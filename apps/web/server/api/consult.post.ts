import { defineEventHandler, setResponseHeader, setResponseStatus } from 'h3'
import { forwardPostToVps, validatePublicPost } from '../utils/vps-site-proxy'

const FALLBACK_RESPONSES = [
  'Terima kasih atas pertanyaan Anda. Untuk informasi lebih detail, silakan hubungi kami melalui WhatsApp di +62 819-9990-0306 atau kunjungi halaman order kami di ekalliptus.com/id/order.',
  'Pertanyaan yang bagus. Tim Ekalliptus siap membantu kebutuhan website, aplikasi mobile, dan sistem ERP Anda. Hubungi WhatsApp +62 819-9990-0306 untuk diskusi cepat.',
  'Saat ini asisten AI sedang dalam mode cadangan. Untuk respons cepat bersama tim, silakan beralih ke tab WhatsApp atau hubungi +62 819-9990-0306.',
]

export default defineEventHandler(async (event) => {
  const checked = await validatePublicPost(event, { bucket: 'consult', limit: 20 })
  if (!checked.ok) return checked.early

  const proxied = await forwardPostToVps(event, '/api/public/site/consult', checked.body)
  setResponseHeader(event, 'Cache-Control', 'no-store')
  if (proxied.handled && proxied.body) {
    setResponseStatus(event, proxied.status)
    return proxied.body
  }

  setResponseStatus(event, 200)
  return {
    reply: FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)],
    handoff: false,
  }
})
