import { ADMIN_CUSTOMER_ROLES, listCustomers } from '@ekalliptus/core'
import { defineEventHandler, getQuery } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  await requireAdminApiSession(event, ADMIN_CUSTOMER_ROLES)

  const query = getQuery(event)
  const search = typeof query.search === 'string' ? query.search : ''
  const service = typeof query.service === 'string' ? query.service : ''
  const sort = (typeof query.sort === 'string' ? query.sort : 'recent') as
    | 'recent'
    | 'spend'
    | 'orders'
  const rawPage = Number(query.page ?? 1)
  const page = Math.max(1, Number.isFinite(rawPage) ? Math.floor(rawPage) : 1)

  const { customers, total, totalPages } = await listCustomers({ search, service, sort, page })
  return { customers, total, totalPages, page, search, service, sort }
})
