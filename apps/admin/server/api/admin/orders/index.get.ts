import { ADMIN_ORDER_ROLES, getSupabase, sanitizePostgrestSearch } from '@ekalliptus/core'
import { defineEventHandler, getQuery } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  await requireAdminApiSession(event, ADMIN_ORDER_ROLES)

  const query = getQuery(event)
  const search = typeof query.search === 'string' ? query.search : ''
  const safeSearch = sanitizePostgrestSearch(search)
  const service = typeof query.service === 'string' ? query.service : ''
  const status = typeof query.status === 'string' ? query.status : ''
  const rawPage = Number(query.page ?? 1)
  const page = Math.max(1, Number.isFinite(rawPage) ? Math.floor(rawPage) : 1)
  const pageSize = 20
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const supabase = getSupabase(true)
  let orders: any[] = []
  let total = 0

  if (supabase) {
    let q = supabase
      .from('orders')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)
    if (safeSearch) q = q.or(`customer_name.ilike.%${safeSearch}%,whatsapp.ilike.%${safeSearch}%`)
    if (service) q = q.eq('service_type', service)
    if (status) q = q.eq('status', status)

    const { data, count } = await q
    orders = data ?? []
    total = count ?? 0
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  return { orders, total, page, totalPages, search, service, status }
})
