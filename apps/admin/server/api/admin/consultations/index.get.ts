import { ADMIN_CONSULTATION_ROLES, getSupabase } from '@ekalliptus/core'
import { defineEventHandler, setResponseStatus } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  await requireAdminApiSession(event, ADMIN_CONSULTATION_ROLES)

  try {
    const supabase = getSupabase(true)
    if (!supabase) {
      return { consultations: [] }
    }

    const { data: consultations, error } = await supabase
      .from('consultations')
      .select('*')
      .order('last_message_at', { ascending: false })
      .limit(50)

    if (error) {
      if (error.code === '42703' || error.code === '42P01') {
        return { consultations: [], needsMigration: true }
      }
      setResponseStatus(event, 500)
      return { error: 'Failed to fetch consultations' }
    }

    const ids = (consultations || []).map((item) => item.id)
    const { data: messages, error: messagesError } =
      ids.length > 0
        ? await supabase
            .from('consultation_messages')
            .select('*')
            .in('consultation_id', ids)
            .order('created_at', { ascending: true })
        : { data: [], error: null }

    if (messagesError) {
      console.error('Consultation messages fetch error:', messagesError)
    }

    const messagesByConsultation = new Map<string, any[]>()
    for (const message of messages || []) {
      const existing = messagesByConsultation.get(message.consultation_id) || []
      existing.push(message)
      messagesByConsultation.set(message.consultation_id, existing)
    }

    const formatted = (consultations || []).map((consultation) => ({
      ...consultation,
      messages: messagesByConsultation.get(consultation.id) || [],
    }))

    return { consultations: formatted }
  } catch (err) {
    console.error('Consultations API error:', err)
    setResponseStatus(event, 500)
    return { error: 'Internal server error' }
  }
})
