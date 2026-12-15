import { defineEventHandler, setResponseHeader, setResponseStatus } from 'h3'
import { validSession as isUuidV4, validText } from '../../src/lib/public-api'
import { isValidWhatsapp, normalizeWhatsapp } from '../../src/utils/whatsapp'
import { forwardPostToVps, validatePublicPost } from '../utils/vps-site-proxy'

const VALID_SERVICES = ['web', 'mobile', 'maintenance']
// Refusals the visitor can act on. Any other VPS 4xx means the Worker and VPS disagree, which is our fault, so
// it is reported as 502 and the page hands the order to WhatsApp instead of blaming the visitor.
const VISITOR_REFUSALS = new Set([400, 409, 422, 429])
const UNAVAILABLE = 'Layanan sementara tidak tersedia. Hubungi WhatsApp.'

/** Orders are stored only by the ERP API on the VPS; this route validates, forwards, and reports honestly. */
export default defineEventHandler(async (event) => {
  const checked = await validatePublicPost(event, { bucket: 'order', limit: 10 })
  if (!checked.ok) return checked.early

  const { service_type, customer_name, whatsapp, description, request_id } = checked.body
  setResponseHeader(event, 'Cache-Control', 'no-store')

  const refuse = (status: number, error: string) => {
    setResponseStatus(event, status)
    return { success: false, error }
  }

  if (!validText(customer_name, 2, 120)) return refuse(400, 'Nama tidak valid')
  if (!validText(description, 10, 5000)) return refuse(400, 'Deskripsi terlalu pendek (min 10 karakter)')
  if (typeof service_type !== 'string' || !VALID_SERVICES.includes(service_type)) {
    return refuse(400, 'Layanan tidak valid')
  }
  if (!validText(whatsapp, 6, 32) || !isValidWhatsapp(whatsapp)) return refuse(400, 'Nomor WhatsApp tidak valid')
  // Older pages send no request_id; when one is sent it must be a real one, or retries would not dedupe.
  if (request_id !== undefined && !isUuidV4(request_id)) return refuse(400, 'request_id tidak valid')

  // Forward only the known fields, never whatever else the visitor put in the body.
  const payload: Record<string, unknown> = { service_type, customer_name, whatsapp, description }
  if (request_id !== undefined) payload.request_id = request_id

  // A thrown or timed-out (15s) fetch comes back as 503 with no body.
  const { status, body } = await forwardPostToVps(event, '/api/public/site/order', payload)
  const reply = (body ?? {}) as { success?: unknown; error?: unknown; data?: { orderId?: unknown } | null }

  if (status >= 200 && status < 300) {
    const orderId = reply.data?.orderId
    // A 2xx without an order id cannot be confirmed as stored, so it is not shown as a stored order.
    if (reply.success !== true || typeof orderId !== 'string' || !orderId) return refuse(502, UNAVAILABLE)
    return {
      success: true,
      data: {
        orderId,
        customerName: customer_name.trim(),
        whatsapp: normalizeWhatsapp(whatsapp),
        serviceType: service_type,
      },
    }
  }
  if (VISITOR_REFUSALS.has(status)) {
    return refuse(status, typeof reply.error === 'string' ? reply.error : 'Order ditolak. Periksa kembali data Anda.')
  }
  return refuse(status >= 500 && status < 600 ? status : 502, UNAVAILABLE)
})
