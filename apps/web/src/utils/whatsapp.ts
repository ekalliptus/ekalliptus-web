/** Shared client/server WhatsApp helpers. No DOM dependencies. */

// Only coerce a local leading 0 to the Indonesian prefix. Prefixing other
// countries' digits with 62 silently produced unreachable leads (a German
// +49 number became 6249...), so non-62 international input is kept as-is.
export function normalizeWhatsapp(input: string): string {
  let cleaned = (input || '').replace(/\D/g, '')
  if (cleaned.startsWith('0')) cleaned = '62' + cleaned.slice(1)
  return cleaned
}

/** 9–15 digits, optionally 62-prefixed (Indonesian local or international). */
export function isValidWhatsapp(input: string): boolean {
  const normalized = normalizeWhatsapp(input)
  if (!normalized.startsWith('62')) return false
  return normalized.length >= 9 && normalized.length <= 15
}

const ORDER_SERVICE_LABELS: Record<string, string> = {
  web: 'Website Development',
  mobile: 'Mobile App Development',
  maintenance: 'Maintenance Server & Web',
}

export interface OrderDetails {
  serviceType: string
  customerName: string
  whatsapp: string
  description: string
}

/** The order as a WhatsApp message. Without an id the order was not stored, so the message is the record. */
export function orderWhatsAppMessage(order: OrderDetails, orderId?: string): string {
  const idLine = orderId ? `\n- Order ID: ${orderId.slice(0, 8).toUpperCase()}` : ''
  return `Halo Ekalliptus, saya ingin konsultasi order.

Detail Order:${idLine}
- Layanan: ${ORDER_SERVICE_LABELS[order.serviceType] || order.serviceType}

Data Saya:
- Nama: ${order.customerName}
- WhatsApp: ${order.whatsapp}

Deskripsi Project:
${order.description}

Mohon info detail & penawaran. Terima kasih!`
}

// The order reaches the shop through WhatsApp either way; only a refused form (bad input, too many
// tries) keeps the visitor on the page to fix it. A server failure must not lose the customer.
export function orderOpensWhatsApp(status: number): boolean {
  return status < 400 || status >= 500
}

export interface OrderAttempt {
  key: string
  requestId?: string
}

/**
 * One request_id per order: a retry of the same details reuses it so the server stores the order once,
 * and edited details get a new one. `newId` may return undefined (no crypto.randomUUID), which sends none.
 */
export function orderAttempt(
  order: OrderDetails,
  previous: OrderAttempt | null,
  newId: () => string | undefined,
): OrderAttempt {
  const key = JSON.stringify([order.serviceType, order.customerName, order.whatsapp, order.description])
  return previous?.key === key && previous.requestId ? previous : { key, requestId: newId() }
}
