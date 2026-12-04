import { createLead } from '@ekalliptus/core'
import { defineEventHandler, setResponseHeader, setResponseStatus } from 'h3'
import { validText } from '../../src/lib/public-api'
import { getSupabase } from '../../src/lib/supabase'
import { SERVICE_TYPE_MAP } from '../../src/utils/pricing'
import { isValidWhatsapp, normalizeWhatsapp } from '../../src/utils/whatsapp'
import { forwardPostToVps, validatePublicPost } from '../utils/vps-site-proxy'

const VALID_SERVICES = ['web', 'mobile', 'maintenance']

export default defineEventHandler(async (event) => {
  const checked = await validatePublicPost(event, { bucket: 'order', limit: 10 })
  if (!checked.ok) return checked.early

  const { service_type, customer_name, whatsapp, description } = checked.body
  setResponseHeader(event, 'Cache-Control', 'no-store')

  if (!validText(customer_name, 2, 120)) {
    setResponseStatus(event, 400)
    return { success: false, error: 'Nama tidak valid' }
  }
  if (!validText(description, 10, 5000)) {
    setResponseStatus(event, 400)
    return { success: false, error: 'Deskripsi terlalu pendek (min 10 karakter)' }
  }
  if (typeof service_type !== 'string' || !VALID_SERVICES.includes(service_type)) {
    setResponseStatus(event, 400)
    return { success: false, error: 'Layanan tidak valid' }
  }
  if (!validText(whatsapp, 6, 32) || !isValidWhatsapp(whatsapp)) {
    setResponseStatus(event, 400)
    return { success: false, error: 'Nomor WhatsApp tidak valid' }
  }

  // Forward to VPS first; fall back to local Worker Supabase when VPS returns 503.
  const proxied = await forwardPostToVps(event, '/api/public/site/order', checked.body)
  if (proxied.handled && proxied.body) {
    setResponseStatus(event, proxied.status)
    return proxied.body
  }

  const supabase = getSupabase(true)
  if (!supabase) {
    setResponseStatus(event, 503)
    return { success: false, error: 'Layanan sementara tidak tersedia. Hubungi WhatsApp.' }
  }

  const serviceType = SERVICE_TYPE_MAP[service_type] || 'website'
  const name = customer_name.trim()
  const desc = description.trim()
  const wa = normalizeWhatsapp(whatsapp)

  const { data: order, error } = await supabase
    .from('orders')
    .insert({
      customer_name: name,
      whatsapp: wa,
      service_type: serviceType,
      description: desc,
      price: null,
      scope: { source: 'web_form', description: desc },
      pricing: {},
      status: 'new',
      schedule_date: new Date().toISOString().split('T')[0],
      schedule_time: '10:00',
      delivery_method: 'pickup',
    })
    .select('id')
    .single()

  if (error || !order) {
    setResponseStatus(event, 500)
    return { success: false, error: 'Gagal membuat order' }
  }

  try {
    await createLead({
      name,
      whatsapp: wa,
      service_interest: serviceType,
      stage: 'new',
      source: 'direct_order',
      order_id: order.id,
      estimated_value: null,
      notes: `Auto-created from order ${order.id.slice(0, 8)}`,
    })
  } catch {
    // Non-blocking lead creation
  }

  return {
    success: true,
    data: { orderId: order.id, customerName: name, whatsapp: wa, serviceType: service_type },
  }
})
