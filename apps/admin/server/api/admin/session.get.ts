import { getAdminSession } from '@ekalliptus/core'
import { defineEventHandler, getHeader, setResponseStatus } from 'h3'
import { ensureAdminRuntimeEnv } from '../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  ensureAdminRuntimeEnv(event)
  const session = await getAdminSession(getHeader(event, 'cookie') ?? null)
  if (!session) {
    setResponseStatus(event, 401)
    return { session: null, error: 'Unauthorized' }
  }

  return {
    session: {
      user: {
        id: session.user.id,
        email: session.user.email ?? null,
      },
      role: session.role,
      displayName: session.displayName,
    },
  }
})
