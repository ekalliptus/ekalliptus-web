import { describe, expect, it } from 'vitest'
import {
  isValidWhatsapp,
  normalizeWhatsapp,
  orderAttempt,
  orderOpensWhatsApp,
  orderWhatsAppMessage,
} from '../utils/whatsapp'

describe('whatsapp normalization', () => {
  it('coerces only the local leading zero, never prefixes other countries', () => {
    expect(normalizeWhatsapp('0812-3456-789')).toBe('628123456789')
    expect(normalizeWhatsapp('628123456789')).toBe('628123456789')
    expect(normalizeWhatsapp('+49 151 23456789')).toBe('4915123456789')
  })
  it('validates 62-prefixed numbers only and rejects foreign prefixes', () => {
    expect(isValidWhatsapp('0812345678')).toBe(true)
    expect(isValidWhatsapp('628123456789')).toBe(true)
    expect(isValidWhatsapp('+49 151 23456789')).toBe(false)
    expect(isValidWhatsapp('12345')).toBe(false)
    expect(isValidWhatsapp('')).toBe(false)
  })
})

describe('order form hand-off to WhatsApp', () => {
  const order = {
    serviceType: 'web',
    customerName: 'Budi',
    whatsapp: '0812345678',
    description: 'Butuh website company profile',
  }

  it('names the stored order, and still carries the whole order when the server could not store it', () => {
    expect(orderWhatsAppMessage(order, 'abcdef12-3456')).toContain('- Order ID: ABCDEF12')

    const unsaved = orderWhatsAppMessage(order)
    expect(unsaved).not.toContain('Order ID')
    expect(unsaved).toContain('- Layanan: Website Development')
    expect(unsaved).toContain('- Nama: Budi')
    expect(unsaved).toContain('- WhatsApp: 0812345678')
    expect(unsaved).toContain('Butuh website company profile')
  })

  it('sends the visitor to WhatsApp when the order was stored or the server failed, not when the form was refused', () => {
    expect([200, 201, 500, 502, 503].map(orderOpensWhatsApp)).toEqual([true, true, true, true, true])
    expect([400, 403, 429].map(orderOpensWhatsApp)).toEqual([false, false, false])
  })

  it('retries the same order under the same request_id and gives changed details a new one', () => {
    let n = 0
    const newId = () => `id-${++n}`

    const first = orderAttempt(order, null, newId)
    expect(first.requestId).toBe('id-1')
    expect(orderAttempt({ ...order }, first, newId).requestId).toBe('id-1')

    const edited = orderAttempt({ ...order, description: 'Butuh toko online' }, first, newId)
    expect(edited.requestId).toBe('id-2')
    expect(orderAttempt(order, edited, newId).requestId).toBe('id-3')
  })

  it('sends no request_id when the browser cannot make one, as older pages did', () => {
    expect(orderAttempt(order, null, () => undefined).requestId).toBeUndefined()
  })
})
