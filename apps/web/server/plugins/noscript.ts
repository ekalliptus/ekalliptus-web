import { setResponseHeader, type H3Event } from 'h3'
import { waLink } from '../../src/lib/constants'

export default function noscriptPlugin(nitroApp: {
  hooks: {
    hook: (
      name: string,
      cb: (...args: any[]) => void,
    ) => void
  }
}) {
  nitroApp.hooks.hook('render:html', (html: { bodyPrepend: string[] }) => {
    html.bodyPrepend.push(
      `<noscript><div style="padding:2rem;text-align:center;font-family:system-ui,sans-serif"><p style="font-size:1.5rem;font-weight:700">Ekalliptus Digital</p><p>Javascript diperlukan untuk melihat website ini dengan baik.</p><p>Hubungi kami: <a href="mailto:alul@ekalliptus.com">alul@ekalliptus.com</a> | <a href="${waLink()}">WhatsApp</a></p><p><a href="/">Kembali ke Beranda</a> | <a href="/order">Order Layanan</a></p></div></noscript>`,
    )
  })

  nitroApp.hooks.hook(
    'render:response',
    (
      response: { statusCode?: number; headers?: Record<string, string | string[] | number> },
      ctx?: { event?: H3Event },
    ) => {
      const status = response.statusCode || ctx?.event?.node?.res?.statusCode || 200
      if (status >= 400 && response.headers) {
        delete response.headers['Cache-Control']
        response.headers['cache-control'] = 'no-store'
      }
    },
  )

  nitroApp.hooks.hook('beforeResponse', (event: H3Event) => {
    const status = event?.node?.res?.statusCode || 200
    if (status >= 400) {
      setResponseHeader(event, 'Cache-Control', 'no-store')
    }
  })
}
