import { createLead } from '@ekalliptus/core'
import { defineEventHandler, getCookie, setCookie, setResponseHeader, setResponseStatus } from 'h3'
import { validSession, validText } from '../../../src/lib/public-api'
import { readEnv } from '../../../src/lib/runtime-env'
import { getSupabase } from '../../../src/lib/supabase'
import type { ConsultationMessageInsert } from '../../../src/types/database'
import { forwardPostToVps, validatePublicPost } from '../../utils/vps-site-proxy'

export default defineEventHandler(async (event) => {
  const checked = await validatePublicPost(event, { bucket: 'consult-admin', limit: 10 })
  if (!checked.ok) return checked.early

  const body = checked.body
  const { message, history, visitor_name } = body
  setResponseHeader(event, 'Cache-Control', 'no-store')

  if (
    !validText(message, 1, 2000) ||
    (visitor_name !== undefined && !validText(visitor_name, 1, 120)) ||
    (history !== undefined &&
      (!Array.isArray(history) ||
        history.length > 10 ||
        history.some(
          (entry: unknown) =>
            !entry ||
            typeof entry !== 'object' ||
            !['user', 'assistant'].includes(String((entry as { role?: unknown }).role ?? '')) ||
            !validText((entry as { content?: unknown }).content, 1, 2000),
        ))) ||
    (body.whatsapp !== undefined && !validText(body.whatsapp, 6, 32)) ||
    (body.email !== undefined && !validText(body.email, 3, 254))
  ) {
    setResponseStatus(event, 400)
    return { error: 'Invalid consultation' }
  }

  const proxied = await forwardPostToVps(event, '/api/public/site/consult/admin', body)
  if (proxied.handled && proxied.body) {
    setResponseStatus(event, proxied.status)
    return proxied.body
  }

  const supabase = getSupabase(true)
  if (!supabase) {
    setResponseStatus(event, 503)
    return { error: 'Service unavailable' }
  }

  const existingSession = getCookie(event, 'consult-session')
  const sessionId = validSession(existingSession) ? existingSession : crypto.randomUUID()
  const isHttps = checked.req.url.startsWith('https://')
  setCookie(event, 'consult-session', sessionId, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'strict',
    path: '/api/consult',
    maxAge: 86400,
  })

  const visitorName = typeof visitor_name === 'string' ? visitor_name : 'Pengunjung'
  const lastMessage = message.length > 200 ? message.slice(0, 200) + '...' : message

  const { data: existingConsultation } = await supabase
    .from('consultations')
    .select('id, unread_count')
    .eq('session_id', sessionId)
    .maybeSingle()

  let consultationId: string
  if (existingConsultation) {
    const { data, error } = await supabase
      .from('consultations')
      .update({
        visitor_name: visitorName,
        status: 'scheduled',
        last_message: lastMessage,
        last_message_at: new Date().toISOString(),
        unread_count: (existingConsultation.unread_count ?? 0) + 1,
      })
      .eq('id', existingConsultation.id)
      .select('id')
      .single()
    if (error || !data) {
      setResponseStatus(event, 503)
      return { error: 'Failed to create consultation' }
    }
    consultationId = data.id
  } else {
    const { data, error } = await supabase
      .from('consultations')
      .upsert(
        {
          session_id: sessionId,
          visitor_name: visitorName,
          status: 'scheduled',
          last_message: lastMessage,
          last_message_at: new Date().toISOString(),
          unread_count: 1,
        },
        { onConflict: 'session_id' },
      )
      .select('id')
      .single()
    if (error || !data) {
      setResponseStatus(event, 503)
      return { error: 'Failed to create consultation' }
    }
    consultationId = data.id
  }

  try {
    const whatsapp = typeof body.whatsapp === 'string' ? body.whatsapp : null
    let shouldCreate = true
    if (whatsapp) {
      const { data: existing } = await supabase
        .from('leads')
        .select('id, stage')
        .eq('whatsapp', whatsapp)
        .not('stage', 'in', '("won","lost")')
        .limit(1)
      if (existing && existing.length > 0) shouldCreate = false
    }
    if (shouldCreate) {
      await createLead({
        name: visitorName !== 'Pengunjung' ? visitorName : 'Visitor',
        whatsapp,
        email: typeof body.email === 'string' ? body.email : null,
        service_interest: null,
        stage: 'contacted',
        source: 'consultation',
        consultation_id: consultationId,
        notes: 'Auto-created from consultation handoff',
      })
    }
  } catch {
    // Non-blocking lead creation
  }

  const messagesToInsert: ConsultationMessageInsert[] = []
  if (Array.isArray(history)) {
    for (let i = 0; i < history.length; i++) {
      const entry = history[i] as { role: string; content: string }
      if (i === history.length - 1 && entry.role === 'user' && entry.content === message) continue
      const senderType = entry.role === 'assistant' ? 'bot' : 'visitor'
      messagesToInsert.push({
        consultation_id: consultationId,
        session_id: sessionId,
        sender_type: senderType,
        sender_name: senderType === 'bot' ? 'eBot' : visitorName,
        content: entry.content.slice(0, 2000),
      })
    }
  }
  messagesToInsert.push({
    consultation_id: consultationId,
    session_id: sessionId,
    sender_type: 'visitor',
    sender_name: visitorName,
    content: message.slice(0, 2000),
  })

  const { error: msgErr } = await supabase.from('consultation_messages').insert(messagesToInsert)
  if (msgErr) {
    setResponseStatus(event, 503)
    return { error: 'Failed to save messages' }
  }

  const supabaseUrl = readEnv('SUPABASE_URL') || ''
  const supabaseAnonKey = readEnv('SUPABASE_ANON_KEY') || ''
  if (supabaseUrl && supabaseAnonKey) {
    try {
      const parsed = new URL(supabaseUrl)
      if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co')) {
        await fetch(`${parsed.origin}/functions/v1/notify-admin`, {
          method: 'POST',
          signal: AbortSignal.timeout(5000),
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({
            type: 'consultation_handoff',
            message,
            session_id: sessionId,
            timestamp: new Date().toISOString(),
          }),
        })
      }
    } catch {
      // Best-effort notification
    }
  }

  return { success: true, session_id: sessionId }
})
