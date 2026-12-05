import { LEAD_STAGE_ORDER, countLeadsByStage, getSupabase } from '@ekalliptus/core'
import { defineEventHandler } from 'h3'
import { requireAdminApiSession } from '../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  const session = await requireAdminApiSession(event)

  const canViewBusiness = session.role !== 'editor'
  const supabase = canViewBusiness ? getSupabase(true) : null

  const now = new Date()
  const todayStart = new Date(now)
  todayStart.setHours(0, 0, 0, 0)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const sevenDaysAgo = new Date(now)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
  sevenDaysAgo.setHours(0, 0, 0, 0)

  let stats = { newOrders: '0', activeChats: '0', openLeads: '0', conversionRate: '0%' }
  let series: Array<{ day: string; value: number }> = []
  let recentOrders: any[] = []
  let leadCounts: Record<string, number> = {}

  if (supabase) {
    const [newOrdersRes, monthOrdersRes, chatsRes, recentRes, weekly, paidRes] = await Promise.all([
      supabase
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', todayStart.toISOString()),
      supabase
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', monthStart.toISOString()),
      supabase
        .from('consultations')
        .select('id', { count: 'exact', head: true })
        .in('status', ['scheduled']),
      supabase
        .from('orders')
        .select('id, customer_name, whatsapp, service_type, status, created_at')
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('payments')
        .select('amount, paid_at')
        .eq('status', 'paid')
        .gte('paid_at', sevenDaysAgo.toISOString()),
      supabase
        .from('payments')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'paid')
        .gte('created_at', monthStart.toISOString()),
    ])

    const orderCount = monthOrdersRes.count ?? 0
    const paid = paidRes.count ?? 0
    stats = {
      newOrders: String(newOrdersRes.count ?? 0),
      activeChats: String(chatsRes.count ?? 0),
      openLeads: '0',
      conversionRate: orderCount > 0 ? `${((paid / orderCount) * 100).toFixed(0)}%` : '0%',
    }

    const buckets = new Map<string, number>()
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo)
      d.setDate(d.getDate() + i)
      buckets.set(d.toISOString().slice(0, 10), 0)
    }
    for (const p of weekly.data ?? []) {
      const day = String(p.paid_at).slice(0, 10)
      buckets.set(day, (buckets.get(day) ?? 0) + Number(p.amount ?? 0))
    }
    series = Array.from(buckets.entries()).map(([day, value]) => ({ day, value }))
    recentOrders = recentRes.data ?? []

    leadCounts = await countLeadsByStage()
    const openStages = LEAD_STAGE_ORDER.filter((s) => s !== 'won' && s !== 'lost')
    stats.openLeads = String(openStages.reduce((sum, s) => sum + (leadCounts[s] ?? 0), 0))
  }

  const today = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now)

  return { stats, series, recentOrders, leadCounts, today }
})
