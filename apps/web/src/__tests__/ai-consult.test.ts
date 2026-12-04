// @vitest-environment node
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { createEvent } from 'h3'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import idLocale from '../i18n/locales/id.json'
import enLocale from '../i18n/locales/en.json'
import jaLocale from '../i18n/locales/ja.json'
import koLocale from '../i18n/locales/ko.json'
import ruLocale from '../i18n/locales/ru.json'
import arLocale from '../i18n/locales/ar.json'
import trLocale from '../i18n/locales/tr.json'

import consultGet from '../../server/api/consult.get'
import consultPost from '../../server/api/consult.post'

function makeH3Event(opts: { url: string; method?: string; headers?: Record<string, string>; body?: unknown }) {
  const socket = new Socket()
  const req = new IncomingMessage(socket)
  const parsed = new URL(opts.url)
  req.url = `${parsed.pathname}${parsed.search}`
  req.method = opts.method ?? 'GET'
  const raw = opts.body !== undefined
    ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body))
    : undefined
  req.headers = {
    host: parsed.host,
    'x-forwarded-proto': parsed.protocol.replace(':', ''),
    ...(raw !== undefined ? { 'content-length': String(Buffer.byteLength(raw)) } : {}),
    ...(opts.headers ?? {}),
  }
  if (raw !== undefined) {
    req.push(Buffer.from(raw))
  }
  req.push(null)
  const res = new ServerResponse(req)
  return createEvent(req, res)
}

describe('/api/consult Nitro proxy to VPS erpapi-rust', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('forwards GET /api/consult status from VPS /api/public/site/consult', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          enabled: true,
          ready: true,
          assistant_name: 'Ekalliptus Bot',
          greeting_message: 'Halo dari VPS Rust',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )

    const event = makeH3Event({ url: 'https://ekalliptus.com/api/consult' })
    const result = await consultGet(event)
    expect(result).toEqual({
      enabled: true,
      ready: true,
      assistant_name: 'Ekalliptus Bot',
      greeting_message: 'Halo dari VPS Rust',
    })
  })

  it('fails gracefully when upstream GET /api/public/site/consult is unreachable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('network down'))

    const event = makeH3Event({ url: 'https://ekalliptus.com/api/consult' })
    const result = await consultGet(event)
    expect(result).toMatchObject({ enabled: false, ready: false, assistant_name: 'eBot' })
  })

  it('forwards POST /api/consult validation errors and replies from VPS', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          reply: 'Silakan lanjut lewat WhatsApp Admin.',
          handoff: true,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )

    const event = makeH3Event({
      url: 'https://ekalliptus.com/api/consult',
      method: 'POST',
      headers: {
        origin: 'https://ekalliptus.com',
        'content-type': 'application/json',
        'cf-connecting-ip': crypto.randomUUID(),
      },
      body: { messages: [{ role: 'user', content: 'chat admin' }], locale: 'id' },
    })

    const result = await consultPost(event)
    expect(event.node.res.statusCode).toBe(200)
    expect(result).toEqual({
      reply: 'Silakan lanjut lewat WhatsApp Admin.',
      handoff: true,
    })
  })

  it('returns fallback reply cleanly if VPS POST fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('timeout'))

    const event = makeH3Event({
      url: 'https://ekalliptus.com/api/consult',
      method: 'POST',
      headers: {
        origin: 'https://ekalliptus.com',
        'content-type': 'application/json',
        'cf-connecting-ip': crypto.randomUUID(),
      },
      body: { messages: [{ role: 'user', content: 'Halo' }], locale: 'id' },
    })

    const result = (await consultPost(event)) as { reply: string; handoff: boolean }
    expect(event.node.res.statusCode).toBe(200)
    expect(result.handoff).toBe(false)
    expect(typeof result.reply).toBe('string')
  })
})

describe('Consultation i18n hygiene (7 locales)', () => {
  it('avoids em dashes in consultation and waForm copy', () => {
    const all = [idLocale, enLocale, jaLocale, koLocale, ruLocale, arLocale, trLocale]
    for (const loc of all) {
      for (const group of [loc.consultation, loc.waForm]) {
        for (const val of Object.values(group ?? {})) {
          if (typeof val === 'string') {
            expect(val).not.toContain('\u2014')
          }
        }
      }
    }
  })
})
