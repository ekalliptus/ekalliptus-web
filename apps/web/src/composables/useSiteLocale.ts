import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { defaultLocale, getDir, t as translate } from '../i18n'
import { locales, localizedPath, stripLocale, type Locale } from '../lib/locale-routing'

const localeSet = new Set<string>(locales)

/** Resolves the validated locale, directionality, translation helper, and canonical paths for the active route. */
export function useSiteLocale() {
  const route = useRoute()

  const locale = computed<Locale>(() => {
    const raw = route.params.locale
    const candidate = Array.isArray(raw) ? raw[0] : raw
    if (typeof candidate === 'string' && localeSet.has(candidate)) {
      return candidate as Locale
    }
    const fromPath = stripLocale(route.path).locale
    return fromPath ?? defaultLocale
  })

  const dir = computed<'ltr' | 'rtl'>(() => getDir(locale.value))

  const publicPathname = computed(() => {
    const stripped = stripLocale(route.path).pathname
    return localizedPath(stripped, locale.value)
  })

  const t = (key: string): string => translate(key, locale.value)

  const lp = (path: string): string => localizedPath(path, locale.value)

  return {
    locale,
    dir,
    publicPathname,
    t,
    lp,
  }
}
