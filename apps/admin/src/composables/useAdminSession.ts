import type { UserRole } from '@ekalliptus/core'
import { useState } from '#imports'

export interface AdminClientSession {
  user: {
    id: string
    email?: string | null
  }
  role: UserRole
  displayName: string
}

/** Shared SSR-hydrated admin session state for layout and pages. */
export function useAdminSession() {
  return useState<AdminClientSession | null>('admin-session', () => null)
}
