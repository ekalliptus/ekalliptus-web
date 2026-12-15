// @vitest-environment node
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { createEvent } from 'h3'
import { beforeEach, expect, it, vi } from 'vitest'

vi.mock('../lib/supabase', () => ({ getSupabase: vi.fn(() => null) }))
vi.mock('@ekalliptus/core', () => ({ createLead: vi.fn() }))
vi.mock('../lib/blog-api', () => ({ fetchErpPublishedPostSummaries: vi.fn() }))

import blogIndexHandler from '../../server/api/blog/index.get'
import orderHandler from '../../server/api/order.post'
import handoffHandler from '../../server/api/consult/admin.post'
import sendHandler from '../../server/api/consult/send.post'
import { fetchErpPublishedPostSummaries } from '../lib/blog-api'
import { getSupabase } from '../lib/supabase'

function makeEvent(url: string, body: unknown, session?: string) {
  const socket = new Socket()
  const req = new IncomingMessage(socket)
  const parsed = new URL(url)
  req.url = `${parsed.pathname}${parsed.search}`
  req.method = 'POST'
  const raw = JSON.stringify(body)
  req.headers = {
    host: parsed.host,
    'x-forwarded-proto': parsed.protocol.replace(':', ''),
    origin: 'https://ekalliptus.com',
    'content-type': 'application/json',
    'content-length': String(Buffer.byteLength(raw)),
    'cf-connecting-ip': crypto.randomUUID(),
    ...(session ? { cookie: `consult-session=${session}` } : {}),
  }
  req.push(Buffer.from(raw))
  req.push(null)
  const res = new ServerResponse(req)
  return createEvent(req, res)
}

beforeEach(() => {
  vi.restoreAllMocks()
  vi.clearAllMocks()
  // No test may reach the real ERP API; each one scripts the replies it needs.
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network is off in tests'))
})

it('answers a missing blog list with 404 and no cache, as the slug and tag routes do', async () => {
  vi.mocked(fetchErpPublishedPostSummaries).mockResolvedValueOnce({ status: 'not_found' })
  const event = makeEvent('https://ekalliptus.com/api/blog?locale=id', {})
  event.node.req.method = 'GET'
  const res = await blogIndexHandler(event)
  expect(event.node.res.statusCode).toBe(404)
  expect(event.node.res.getHeader('cache-control')).toBe('no-store')
  expect(res).toEqual({ status: 'not_found' })
})

it('rejects oversized order fields before accessing the DB', async () => {
  const event = makeEvent('https://ekalliptus.com/api/order', {
    customer_name: 'x'.repeat(121),
    description: 'A valid description',
    whatsapp: '081999900306',
    service_type: 'web',
  })
  await orderHandler(event)
  expect(event.node.res.statusCode).toBe(400)
  expect(getSupabase).not.toHaveBeenCalled()
})

const ORDER = {
  service_type: 'web',
  customer_name: ' Budi ',
  whatsapp: '081999900306',
  description: 'Butuh website company profile',
}
const REQUEST_ID = '3f2b8c1e-9a4d-4e7f-8b2c-1d5e6f7a8b9c'
const ORDER_ID = 'a1b2c3d4-0000-4000-8000-000000000001'
const stored = () => Response.json({ success: true, data: { orderId: ORDER_ID } })

it('stores the order only through the VPS and answers with the order', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(stored())
  const event = makeEvent('https://ekalliptus.com/api/order', { ...ORDER, request_id: REQUEST_ID, price: 1 })
  const res = await orderHandler(event)

  expect(event.node.res.statusCode).toBe(200)
  expect(event.node.res.getHeader('cache-control')).toBe('no-store')
  expect(res).toEqual({
    success: true,
    data: { orderId: ORDER_ID, customerName: 'Budi', whatsapp: '6281999900306', serviceType: 'web' },
  })
  const [url, init] = fetchMock.mock.calls[0]
  expect(String(url)).toMatch(/\/api\/public\/site\/order$/)
  expect(JSON.parse(String(init?.body))).toEqual({ ...ORDER, request_id: REQUEST_ID })
  expect(getSupabase).not.toHaveBeenCalled()
})

it('still takes an order from an older page that sends no request_id', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(stored())
  const event = makeEvent('https://ekalliptus.com/api/order', ORDER)
  await orderHandler(event)
  expect(event.node.res.statusCode).toBe(200)
  expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual(ORDER)
})

it.each([['not-a-uuid'], [''], [null], [42]])('refuses request_id %j before forwarding', async (request_id) => {
  const fetchMock = vi.spyOn(globalThis, 'fetch')
  const event = makeEvent('https://ekalliptus.com/api/order', { ...ORDER, request_id })
  const res = await orderHandler(event)
  expect(event.node.res.statusCode).toBe(400)
  expect(res).toMatchObject({ success: false })
  expect(fetchMock).not.toHaveBeenCalled()
})

it.each([
  ['the VPS says it cannot store orders', () => Promise.resolve(Response.json({ error: 'x' }, { status: 503 })), 503],
  ['the VPS fails', () => Promise.resolve(Response.json({ success: false, error: 'Gagal membuat order' }, { status: 500 })), 500],
  ['the VPS cannot be reached', () => Promise.reject(new TypeError('fetch failed')), 503],
  ['the VPS answers 2xx without an order id', () => Promise.resolve(Response.json({ success: true, data: {} })), 502],
  ['the VPS answers 2xx with a non-JSON page', () => Promise.resolve(new Response('<html>ok</html>', { status: 200 })), 502],
  ['the VPS answers 5xx with a non-JSON page', () => Promise.resolve(new Response('<html>Bad gateway</html>', { status: 502 })), 502],
  ['the VPS has no such route', () => Promise.resolve(new Response('Not Found', { status: 404 })), 502],
])('answers 5xx without claiming an order when %s, and never falls back to Supabase', async (_label, reply, status) => {
  vi.spyOn(globalThis, 'fetch').mockImplementationOnce(reply)
  const event = makeEvent('https://ekalliptus.com/api/order', { ...ORDER, request_id: REQUEST_ID })
  const res = await orderHandler(event)
  expect(event.node.res.statusCode).toBe(status)
  expect(res).toMatchObject({ success: false, error: expect.any(String) })
  expect(getSupabase).not.toHaveBeenCalled()
})

it('passes a refusal from the VPS back to the visitor as the same 4xx', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    Response.json({ success: false, error: 'Nomor WhatsApp tidak valid' }, { status: 400 }),
  )
  const event = makeEvent('https://ekalliptus.com/api/order', ORDER)
  const res = await orderHandler(event)
  expect(event.node.res.statusCode).toBe(400)
  expect(res).toEqual({ success: false, error: 'Nomor WhatsApp tidak valid' })
})

it('gives up on a VPS that never answers and reports it unavailable', async () => {
  vi.useFakeTimers()
  try {
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) =>
          init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))),
        ),
    )
    const event = makeEvent('https://ekalliptus.com/api/order', ORDER)
    const pending = orderHandler(event)
    await vi.advanceTimersByTimeAsync(15_000)
    const res = await pending
    expect(event.node.res.statusCode).toBe(503)
    expect(res).toMatchObject({ success: false })
  } finally {
    vi.useRealTimers()
  }
})

it('does not claim handoff success without storage', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({ error: 'unavailable' }), { status: 503 }))
  const event = makeEvent('https://ekalliptus.com/api/consult/admin', { message: 'Hello' })
  const res = await handoffHandler(event)
  expect(event.node.res.statusCode).toBe(503)
  expect(res).not.toHaveProperty('success', true)
})

it('rejects client-supplied victim session IDs without the server cookie', async () => {
  const event = makeEvent('https://ekalliptus.com/api/consult/send', {
    session_id: crypto.randomUUID(),
    message: 'Hello',
  })
  await sendHandler(event)
  expect(event.node.res.statusCode).toBe(403)
  expect(getSupabase).not.toHaveBeenCalled()
})

it('validates history entries before DB writes', async () => {
  const event = makeEvent('https://ekalliptus.com/api/consult/admin', {
    message: 'Hello',
    history: [null],
  })
  await handoffHandler(event)
  expect(event.node.res.statusCode).toBe(400)
  expect(getSupabase).not.toHaveBeenCalled()
})
