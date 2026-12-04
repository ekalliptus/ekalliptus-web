import { createLead } from '@ekalliptus/core'
import { defineEventHandler, getCookie, setResponseHeader, setResponseStatus } from 'h3'
import { validSession, validText } from '../../../src/lib/public-api'
import { getSupabase } from '../../../src/lib/supabase'
import { forwardPostToVps, validatePublicPost } from '../../utils/vps-site-proxy'

export default defineEventHandler(async (event) => {
  const checked = await validatePublicPost(event, { bucket: 'consult-send', limit: 20 })
  if (!checked.ok) return checked.early

  setResponseHeader(event, 'Cache-Control', 'no-store')
  const { message, visitor_name } = checked.body
  const sessionId = getCookie(event, 'consult-session')
  if (!validSession(sessionId)) {
    setResponseStatus(event, 403)
    return { error: 'Start a consultation first' }
  }
  if (!validText(message, 1, 2000) || (visitor_name !== undefined && !validText(visitor_name, 1, 120))) {
    setResponseStatus(event, 400)
    return { error: 'Invalid message' }
  }

  const proxied = await forwardPostToVps(event, '/api/public/site/consult/send', checked.body)
  if (proxied.handled && proxied.body) {
    setResponseStatus(event, proxied.status)
    return proxied.body
  }

  const supabase = getSupabase(true)
  if (!supabase) {
    setResponseStatus(event, 503)
    return { error: 'Service unavailable' }
  }

  const visitorName = typeof visitor_name === 'string' ? visitor_name : 'Pengunjung'
  const { data: consultation, error: consultError } = await supabase
    .from('consultations')
    .select('id, unread_count')
    .eq('session_id', sessionId)
    .single()

  if (consultError || !consultation) {
    const { data: newConsultation, error: insertError } = await supabase
      .from('consultations')
      .insert({
        session_id: sessionId,
        visitor_name: visitorName,
        status: 'scheduled',
        last_message: message.length > 200 ? message.slice(0, 200) + '...' : message,
        last_message_at: new Date().toISOString(),
        unread_count: 1,
      })
      .select('id')
      .single()
    if (insertError || !newConsultation) {
      setResponseStatus(event, 500)
      return { error: 'Failed to create consultation' }
    }
    try {
      await createLead({
        name: visitorName !== 'Pengunjung' ? visitorName : 'Visitor',
        whatsapp: null,
        email: null,
        service_interest: null,
        stage: 'new',
        source: 'consultation',
        consultation_id: newConsultation.id,
        notes: 'Auto-created from consultation (first message)',
      })
    } catch {
      // Non-blocking
    }
    const { error: msgError } = await supabase.from('consultation_messages').insert({
      consultation_id: newConsultation.id,
      session_id: sessionId,
      sender_type: 'visitor',
      sender_name: visitorName,
      content: message.slice(0, 2000),
    })
    if (msgError) {
      setResponseStatus(event, 503)
      return { error: 'Failed to save message' }
    }
    return { success: true }
  }

  const { error: msgError } = await supabase.from('consultation_messages').insert({
    consultation_id: consultation.id,
    session_id: sessionId,
    sender_type: 'visitor',
    sender_name: visitorName,
    content: message.slice(0, 2000),
  })
  if (msgError) {
    setResponseStatus(event, 503)
    return { error: 'Failed to save message' }
  }

  await supabase
    .from('consultations')
    .update({
      last_message: message.length > 200 ? message.slice(0, 200) + '...' : message,
      last_message_at: new Date().toISOString(),
      unread_count: (consultation.unread_count ?? 0) + 1,
      status: 'scheduled',
    })
    .eq('id', consultation.id)

  return { success: true }
})
