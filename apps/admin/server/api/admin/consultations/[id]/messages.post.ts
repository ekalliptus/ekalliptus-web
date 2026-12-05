import { ADMIN_CONSULTATION_ROLES, getSupabase, writeAudit } from '@ekalliptus/core'
import { defineEventHandler, getHeader, getRouterParam, readBody, setResponseStatus } from 'h3'
import { requireAdminApiSession } from '../../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  const session = await requireAdminApiSession(event, ADMIN_CONSULTATION_ROLES)

  const id = getRouterParam(event, 'id')
  if (!id) {
    setResponseStatus(event, 400)
    return { error: 'Consultation ID is required' }
  }

  try {
    const body = (await readBody<Record<string, any>>(event).catch(() => null)) ?? {}
    const content = body.content
    const senderName = typeof body.sender_name === 'string' && body.sender_name ? body.sender_name : 'Admin'

    if (typeof content !== 'string' || !content.trim()) {
      setResponseStatus(event, 400)
      return { error: 'Message content is required' }
    }

    const supabase = getSupabase(true)
    if (!supabase) {
      setResponseStatus(event, 500)
      return { error: 'Database connection failed' }
    }

    const { data: consultation, error: consultationError } = await supabase
      .from('consultations')
      .select('id, session_id')
      .eq('id', id)
      .single()

    if (consultationError || !consultation) {
      setResponseStatus(event, 404)
      return { error: 'Consultation not found' }
    }

    const messagePayload = {
      consultation_id: consultation.id,
      session_id: consultation.session_id,
      sender_type: 'admin',
      sender_name: session.displayName || senderName,
      content: content.trim().slice(0, 2000),
      is_read: true,
    }

    const { data: insertedMessage, error: insertError } = await supabase
      .from('consultation_messages')
      .insert(messagePayload)
      .select()
      .single()

    if (insertError || !insertedMessage) {
      console.error('Admin reply insert error:', insertError)
      setResponseStatus(event, 500)
      return { error: 'Failed to send message' }
    }

    await supabase
      .from('consultations')
      .update({
        last_message: messagePayload.content,
        last_message_at: new Date().toISOString(),
        unread_count: 0,
        status: 'scheduled',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    await writeAudit({
      user_id: session.user.id,
      action: 'create',
      table_name: 'consultation_messages',
      record_id: insertedMessage.id,
      new_values: insertedMessage,
      ip_address: getHeader(event, 'cf-connecting-ip') || '0.0.0.0',
      user_agent: getHeader(event, 'user-agent') ?? null,
    })

    setResponseStatus(event, 201)
    return { message: insertedMessage }
  } catch (err) {
    console.error('Admin consultation reply error:', err)
    setResponseStatus(event, 500)
    return { error: 'Internal server error' }
  }
})
