import { ADMIN_ORDER_ROLES, getSupabase, writeAudit } from '@ekalliptus/core'
import { defineEventHandler, getRouterParam, readBody, setResponseStatus } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

const ALLOWED_ORDER_STATUSES = new Set(['new', 'contacted', 'in_progress', 'done', 'cancelled'])

export default defineEventHandler(async (event) => {
  const session = await requireAdminApiSession(event, ADMIN_ORDER_ROLES)

  try {
    const id = getRouterParam(event, 'id')
    const body = (await readBody<Record<string, any>>(event).catch(() => null)) ?? {}
    const status = typeof body.status === 'string' ? body.status : ''
    const supabase = getSupabase(true)

    if (!supabase || !id || !status) {
      setResponseStatus(event, 400)
      return { error: 'Parameter tidak lengkap.' }
    }
    if (!ALLOWED_ORDER_STATUSES.has(status)) {
      setResponseStatus(event, 400)
      return { error: 'Status order tidak valid.' }
    }

    const { data: oldOrder } = await supabase
      .from('orders')
      .select('status, customer_name')
      .eq('id', id)
      .single()

    const { error } = await supabase
      .from('orders')
      .update({ status: status as any })
      .eq('id', id)

    if (error) {
      console.error('Order status update error:', error)
      setResponseStatus(event, 500)
      return { error: 'Gagal memperbarui status.' }
    }

    try {
      await writeAudit({
        user_id: session.user.id,
        action: 'update_status',
        table_name: 'orders',
        record_id: id,
        old_values: { status: oldOrder?.status },
        new_values: { status, customer_name: oldOrder?.customer_name },
      })
    } catch (auditErr) {
      console.error('Audit log failed:', auditErr)
    }

    return { success: true }
  } catch (err) {
    console.error('Update status error:', err)
    setResponseStatus(event, 500)
    return { error: 'Terjadi kesalahan sistem.' }
  }
})
