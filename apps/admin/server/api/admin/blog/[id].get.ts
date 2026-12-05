import { ADMIN_BLOG_ROLES, getPost } from '@ekalliptus/core'
import { defineEventHandler, getRouterParam, setResponseStatus } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  await requireAdminApiSession(event, ADMIN_BLOG_ROLES)

  const id = getRouterParam(event, 'id')
  if (!id) {
    setResponseStatus(event, 404)
    return { post: null }
  }

  const post = await getPost(id)
  if (!post) {
    setResponseStatus(event, 404)
    return { post: null }
  }

  return { post }
})
