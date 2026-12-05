import { defineNuxtRouteMiddleware, navigateTo, useRequestFetch } from '#imports'
import { useAdminSession, type AdminClientSession } from '~/composables/useAdminSession'

export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === '/') {
    return navigateTo('/admin', { redirectCode: 302 })
  }

  const sessionState = useAdminSession()

  if (to.path === '/admin/login') {
    if (import.meta.server && !sessionState.value) {
      try {
        const requestFetch = useRequestFetch()
        const res = await requestFetch<{ session: AdminClientSession | null }>('/api/admin/session')
        if (res?.session) {
          sessionState.value = res.session
        }
      } catch {
        // Unauthenticated stays on login
      }
    }

    if (sessionState.value) {
      const nextRaw = typeof to.query.next === 'string' ? to.query.next : '/admin'
      const safeNext = nextRaw.startsWith('/admin') && nextRaw !== '/admin/login' ? nextRaw : '/admin'
      return navigateTo(safeNext, { redirectCode: 302 })
    }
    return
  }

  if (to.path === '/admin' || to.path.startsWith('/admin/')) {
    if (import.meta.server || !sessionState.value) {
      try {
        const requestFetch = useRequestFetch()
        const res = await requestFetch<{ session: AdminClientSession | null }>('/api/admin/session')
        sessionState.value = res?.session ?? null
      } catch {
        sessionState.value = null
      }
    }

    if (!sessionState.value) {
      const next = encodeURIComponent(to.fullPath || '/admin')
      return navigateTo(`/admin/login?next=${next}`, { redirectCode: 302 })
    }
  }
})
