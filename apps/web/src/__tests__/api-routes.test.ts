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

it('fails closed without privileged server configuration when VPS returns 503', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({ error: 'unavailable' }), { status: 503 }))
  const event = makeEvent('https://ekalliptus.com/api/order', {
    customer_name: 'Test',
    description: 'A valid description',
    whatsapp: '081999900306',
    service_type: 'web',
  })
  await orderHandler(event)
  expect(event.node.res.statusCode).toBe(503)
  expect(getSupabase).toHaveBeenCalledWith(true)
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
