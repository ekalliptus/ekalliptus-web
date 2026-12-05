import { ADMIN_AUDIT_ROLES, listAudit } from '@ekalliptus/core'
import { defineEventHandler, getQuery } from 'h3'
import { requireAdminApiSession } from '../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  await requireAdminApiSession(event, ADMIN_AUDIT_ROLES)

  const query = getQuery(event)
  const table = typeof query.table === 'string' && query.table.trim() ? query.table.trim() : undefined
  const action =
    typeof query.action === 'string' && query.action.trim() ? query.action.trim() : undefined
  const from = typeof query.from === 'string' && query.from.trim() ? query.from.trim() : undefined
  const to = typeof query.to === 'string' && query.to.trim() ? query.to.trim() : undefined
  const rawPage = Number(query.page ?? 1)
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1

  const result = await listAudit({ table, action, from, to, page })
  return {
    logs: result.rows,
    rows: result.rows,
    total: result.total,
    totalPages: result.totalPages,
    page: result.page,
  }
})
