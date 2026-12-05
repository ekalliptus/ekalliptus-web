import { ADMIN_COOKIE_NAME } from '@ekalliptus/core'
import { defineEventHandler, getHeader, getRequestURL, setResponseHeader } from 'h3'

export default defineEventHandler((event) => {
  const reqUrl = getRequestURL(event)
  const isHttps =
    reqUrl.protocol === 'https:' || getHeader(event, 'x-forwarded-proto') === 'https'
  const secureFlag = isHttps ? '; Secure' : ''

  setResponseHeader(
    event,
    'Set-Cookie',
    `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`,
  )
  return { ok: true }
})
