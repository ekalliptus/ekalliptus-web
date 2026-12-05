import {
  ADMIN_LEAD_DELETE_ROLES,
  ADMIN_LEAD_ROLES,
  LEAD_STAGE_ORDER,
  deleteLead,
  getLead,
  isValidStageTransition,
  requireRole,
  updateLead,
  writeAudit,
} from '@ekalliptus/core'
import { defineEventHandler, getHeader, getRouterParam, readBody, setResponseStatus } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  const session = await requireAdminApiSession(event, ADMIN_LEAD_ROLES)

  const id = getRouterParam(event, 'id')
  if (!id) {
    setResponseStatus(event, 400)
    return { error: 'Lead ID is required' }
  }

  const current = await getLead(id)
  if (!current) {
    setResponseStatus(event, 404)
    return { error: 'Lead not found' }
  }

  const ip = getHeader(event, 'cf-connecting-ip') || '0.0.0.0'
  const ua = getHeader(event, 'user-agent') ?? null

  if (event.method === 'PATCH') {
    try {
      const body = await readBody<Record<string, any>>(event).catch(() => null)
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        setResponseStatus(event, 400)
        return { error: 'Invalid request body' }
      }

      const updatePayload: Record<string, unknown> = {}
      if (typeof body.name === 'string' && body.name.trim()) {
        updatePayload.name = body.name.trim().slice(0, 120)
      }
      if (body.whatsapp === null || typeof body.whatsapp === 'string') {
        updatePayload.whatsapp = body.whatsapp
      }
      if (body.email === null || typeof body.email === 'string') {
        updatePayload.email = body.email
      }
      if (body.company === null || typeof body.company === 'string') {
        updatePayload.company = body.company
      }
      if (body.service_interest === null || typeof body.service_interest === 'string') {
        updatePayload.service_interest = body.service_interest
      }
      if (body.notes === null || typeof body.notes === 'string') {
        updatePayload.notes = body.notes
      }
      if (body.stage !== undefined) {
        if (!LEAD_STAGE_ORDER.includes(body.stage) || !isValidStageTransition(current.stage, body.stage)) {
          setResponseStatus(event, 400)
          return { error: 'Transition status tidak valid' }
        }
        updatePayload.stage = body.stage
      }
      if (body.estimated_value !== undefined) {
        if (body.estimated_value === null || body.estimated_value === '') {
          updatePayload.estimated_value = null
        } else {
          const parsedVal = Number(body.estimated_value)
          if (!Number.isFinite(parsedVal) || parsedVal < 0) {
            setResponseStatus(event, 400)
            return { error: 'Estimasi nilai tidak valid' }
          }
          updatePayload.estimated_value = parsedVal
        }
      }

      if (Object.keys(updatePayload).length === 0) {
        setResponseStatus(event, 400)
        return { error: 'Tidak ada field valid untuk diperbarui' }
      }

      const updated = await updateLead(id, updatePayload as any)
      if (!updated) {
        setResponseStatus(event, 500)
        return { error: 'Failed to update lead' }
      }

      await writeAudit({
        user_id: session.user.id,
        action: 'update',
        table_name: 'leads',
        record_id: updated.id,
        old_values: current,
        new_values: updated,
        ip_address: ip,
        user_agent: ua,
      })

      return { lead: updated }
    } catch (err) {
      console.error('Update lead API error:', err)
      setResponseStatus(event, 500)
      return { error: 'Internal server error' }
    }
  }

  if (event.method === 'DELETE') {
    if (!requireRole(session, ADMIN_LEAD_DELETE_ROLES)) {
      setResponseStatus(event, 403)
      return { error: 'Forbidden' }
    }
    try {
      const ok = await deleteLead(id)
      if (ok) {
        await writeAudit({
          user_id: session.user.id,
          action: 'delete',
          table_name: 'leads',
          record_id: id,
          old_values: current,
          ip_address: ip,
          user_agent: ua,
        })
      }
      setResponseStatus(event, ok ? 200 : 500)
      return { success: ok }
    } catch (err) {
      console.error('Delete lead API error:', err)
      setResponseStatus(event, 500)
      return { error: 'Internal server error' }
    }
  }

  setResponseStatus(event, 405)
  return { error: 'Method not allowed' }
})
