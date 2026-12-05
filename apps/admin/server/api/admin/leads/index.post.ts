import { ADMIN_LEAD_ROLES, createLead, writeAudit } from '@ekalliptus/core'
import { defineEventHandler, getHeader, readBody, setResponseStatus } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  const session = await requireAdminApiSession(event, ADMIN_LEAD_ROLES)

  try {
    const body = (await readBody<Record<string, any>>(event).catch(() => null)) ?? {}
    if (!body.name || typeof body.name !== 'string') {
      setResponseStatus(event, 400)
      return { error: 'name is required' }
    }

    const lead = await createLead({
      name: body.name,
      whatsapp: body.whatsapp ?? null,
      email: body.email ?? null,
      company: body.company ?? null,
      service_interest: body.service_interest ?? null,
      stage: body.stage ?? 'new',
      source: body.source ?? 'manual',
      notes: body.notes ?? null,
      estimated_value: body.estimated_value ? Number(body.estimated_value) : null,
    })

    if (!lead) {
      setResponseStatus(event, 500)
      return { error: 'Failed to create lead' }
    }

    await writeAudit({
      user_id: session.user.id,
      action: 'create',
      table_name: 'leads',
      record_id: lead.id,
      new_values: lead,
      ip_address: getHeader(event, 'cf-connecting-ip') || '0.0.0.0',
      user_agent: getHeader(event, 'user-agent') ?? null,
    })

    setResponseStatus(event, 201)
    return { lead }
  } catch (err) {
    console.error('Create lead API error:', err)
    setResponseStatus(event, 500)
    return { error: 'Internal server error' }
  }
})
