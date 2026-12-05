import { ADMIN_BLOG_ROLES, listPosts } from '@ekalliptus/core'
import { defineEventHandler, getQuery } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  await requireAdminApiSession(event, ADMIN_BLOG_ROLES)

  const query = getQuery(event)
  const search = typeof query.search === 'string' ? query.search : ''
  const status = typeof query.status === 'string' ? query.status : ''
  const locale = typeof query.locale === 'string' ? query.locale : ''
  const rawPage = Number(query.page ?? 1)
  const page = Math.max(1, Number.isFinite(rawPage) ? Math.floor(rawPage) : 1)

  const { posts, total, totalPages } = await listPosts({
    search: search || undefined,
    status: (status || undefined) as any,
    locale: locale || undefined,
    page,
  })

  return { posts, total, totalPages, page, search, status, locale }
})
