import { ADMIN_ORDER_ROLES, getSupabase } from '@ekalliptus/core'
import { defineEventHandler, getRouterParam } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  await requireAdminApiSession(event, ADMIN_ORDER_ROLES)

  const id = getRouterParam(event, 'id')
  const supabase = getSupabase(true)
  if (!supabase || !id) {
    return { order: null }
  }

  const { data: order } = await supabase.from('orders').select('*').eq('id', id).single()
  return { order: order ?? null }
})
