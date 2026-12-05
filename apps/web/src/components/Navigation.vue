<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowUpRight, Languages, Menu, Moon, Sun, X } from 'lucide-vue-next'
import { useScrollProgress } from '../composables/useScrollMotion'
import { useSiteLocale } from '../composables/useSiteLocale'
import { localizedPath, type Locale } from '../lib/locale-routing'

interface SectionLink {
  key: string
  hash?: string
  href?: string
  dropdown?: boolean
  external?: boolean
  fixedLocale?: boolean
}

const sectionLinks: SectionLink[] = [
  { key: 'home', hash: '#home' },
  { key: 'services', hash: '#services', dropdown: true },
  { key: 'portfolio', href: '/portfolio', external: true },
  // Blog exists only in Indonesian; localized blog URLs 404, so always target /id/blog.
  { key: 'blog', href: '/id/blog', external: true, fixedLocale: true },
  { key: 'about', href: '/about', external: true },
  { key: 'contact', hash: '#contact' },
]

const serviceItems = [
  { key: 'websiteDevelopment', href: '/services/website' },
  { key: 'mobileAppDevelopment', href: '/services/mobile-app' },
  { key: 'websiteMaintenance', href: '/services/maintenance' },
]

const languages: Array<{ code: Locale; name: string; flag: string; nativeName: string }> = [
  { code: 'id', name: 'Bahasa Indonesia', flag: '/flags/id.svg', nativeName: 'Indonesia' },
  { code: 'en', name: 'English', flag: '/flags/us.svg', nativeName: 'English' },
  { code: 'ja', name: '日本語', flag: '/flags/jp.svg', nativeName: '日本語' },
  { code: 'ko', name: '한국어', flag: '/flags/kr.svg', nativeName: '한국어' },
  { code: 'ru', name: 'Русский', flag: '/flags/ru.svg', nativeName: 'Русский' },
  { code: 'ar', name: 'العربية', flag: '/flags/sa.svg', nativeName: 'العربية' },
  { code: 'tr', name: 'Türkçe', flag: '/flags/tr.svg', nativeName: 'Türkçe' },
]

const blogUnavailableNotice = 'Artikel hanya tersedia dalam Bahasa Indonesia'

const route = useRoute()
const router = useRouter()
const { locale, publicPathname, t, lp } = useSiteLocale()
const { progress: scrollProgress } = useScrollProgress()

const currentLanguage = computed(
  () => languages.find((lang) => lang.code === locale.value) || languages[0],
)

const isHomePage = computed(() => publicPathname.value === lp('/'))

// Blog articles are Indonesian-only: disable non-Indonesian language switchers on blog routes.
const isBlogRoute = computed(() => {
  const barePath = publicPathname.value.replace(/[?#].*$/, '')
  return (
    barePath === '/id/blog' ||
    barePath.startsWith('/id/blog/') ||
    barePath === '/blog' ||
    barePath.startsWith('/blog/')
  )
})

const menuOpen = ref(false)
const langModalOpen = ref(false)
const servicesOpen = ref(false)
const scrolled = ref(false)
const isDark = ref(false)

const servicesGroupRef = ref<HTMLElement | null>(null)
const mobileToggleRef = ref<HTMLButtonElement | null>(null)
const mobileMenuRef = ref<HTMLElement | null>(null)
const langToggleRef = ref<HTMLButtonElement | null>(null)
const langModalRef = ref<HTMLElement | null>(null)

let previousLangFocus: HTMLElement | null = null
let previousMenuFocus: HTMLElement | null = null
let themeTransitionSeq = 0
let activeThemeAnimation: Animation | null = null
let pendingThemePersist: 'light' | 'dark' | null = null
let themeFallbackTimer: number | null = null

function persistTheme(mode: 'light' | 'dark') {
  try {
    localStorage.setItem('ekal-theme', mode)
  } catch {
    // Ignore storage failures in private browsing.
  }
}

function toggleTheme(event: MouseEvent) {
  const root = document.documentElement
  const newDark = !root.classList.contains('dark')
  const nextMode: 'light' | 'dark' = newDark ? 'dark' : 'light'

  const vw = Math.max(window.innerWidth, document.documentElement.clientWidth)
  const vh = Math.max(
    window.innerHeight,
    document.documentElement.clientHeight,
    window.visualViewport ? window.visualViewport.height : 0,
  )
  const target = event.currentTarget as HTMLElement | null
  let x = vw - 44
  let y = 42
  if (target && typeof target.getBoundingClientRect === 'function') {
    const r = target.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) {
      x = r.left + r.width / 2
      y = r.top + r.height / 2
    }
  }
  x = Math.round(x)
  y = Math.round(y)
  const baseRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y))
  const maxRadius = Math.ceil(baseRadius * 1.1 + 48)

  if (typeof document.startViewTransition === 'function') {
    const seq = ++themeTransitionSeq
    try {
      if (activeThemeAnimation) {
        try {
          activeThemeAnimation.cancel()
        } catch {
          // Ignore animation cancellation errors on aborted transitions.
        }
        activeThemeAnimation = null
      }
      pendingThemePersist = nextMode

      const transition = document.startViewTransition(async () => {
        root.classList.add('theme-switching')
        root.classList.toggle('dark', newDark)
        isDark.value = newDark
        await nextTick()
      })

      void transition.ready
        .then(() => {
          if (themeTransitionSeq !== seq) return
          activeThemeAnimation = root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${maxRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 480,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'both',
              pseudoElement: '::view-transition-new(root)',
            },
          )
        })
        .catch(() => {
          // Ignore aborted view transitions on rapid repeated clicks.
        })

      void transition.finished
        .catch(() => {
          // Ignore aborted view transitions on rapid repeated clicks.
        })
        .finally(() => {
          if (themeTransitionSeq === seq) {
            root.classList.remove('theme-switching')
            activeThemeAnimation = null
            if (pendingThemePersist !== null) {
              persistTheme(pendingThemePersist)
              pendingThemePersist = null
            }
          }
        })
      return
    } catch {
      if (themeTransitionSeq === seq) {
        root.classList.remove('theme-switching')
        activeThemeAnimation = null
      }
    }
  }

  root.classList.remove('theme-switching')
  if (themeFallbackTimer !== null) {
    window.clearTimeout(themeFallbackTimer)
  }
  root.classList.add('theme-transitioning')
  root.classList.toggle('dark', newDark)
  isDark.value = newDark
  persistTheme(nextMode)
  pendingThemePersist = null
  themeFallbackTimer = window.setTimeout(() => {
    root.classList.remove('theme-transitioning')
    themeFallbackTimer = null
  }, 300)
}

function toggleMobileMenu() {
  if (menuOpen.value) {
    closeMobileMenu()
  } else {
    previousMenuFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    menuOpen.value = true
    void nextTick(() => {
      const first = mobileMenuRef.value?.querySelector<HTMLElement>('button:not([disabled]), a[href]')
      first?.focus()
    })
  }
}

function closeMobileMenu(restoreFocus = true) {
  if (!menuOpen.value) return
  menuOpen.value = false
  if (restoreFocus) {
    ;(previousMenuFocus ?? mobileToggleRef.value)?.focus()
  }
  previousMenuFocus = null
}

async function openLangModal() {
  previousLangFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  langModalOpen.value = true
  await nextTick()
  const first = langModalRef.value?.querySelector<HTMLElement>('button:not([disabled]), a[href]')
  first?.focus()
}

function closeLangModal(restoreFocus = true) {
  if (!langModalOpen.value) return
  langModalOpen.value = false
  if (restoreFocus) {
    ;(previousLangFocus ?? langToggleRef.value)?.focus()
  }
  previousLangFocus = null
}

function onServicesFocusOut(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (!servicesGroupRef.value || (next && servicesGroupRef.value.contains(next))) return
  servicesOpen.value = false
}

function handleHashAction(hash?: string) {
  if (!hash) return
  if (isHomePage.value) {
    const id = hash.replace('#', '')
    const target = document.getElementById(id)
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    closeMobileMenu(false)
    return
  }
  closeMobileMenu(false)
  void router.push(`${lp('/')}${hash}`)
}

function handleLangModalKeydown(event: KeyboardEvent) {
  if (!langModalOpen.value || event.key !== 'Tab' || !langModalRef.value) return
  const focusables = Array.from(
    langModalRef.value.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'),
  ).filter((el) => el.getClientRects().length > 0)
  if (focusables.length === 0) return
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  } else if (!langModalRef.value.contains(document.activeElement)) {
    event.preventDefault()
    first.focus()
  }
}

function onDocumentKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (langModalOpen.value) {
    closeLangModal(true)
  }
  if (menuOpen.value) {
    closeMobileMenu(true)
  }
  if (servicesOpen.value) {
    servicesOpen.value = false
  }
}

function onWindowScroll() {
  const nextScrolled = window.scrollY > 32
  if (nextScrolled !== scrolled.value) {
    scrolled.value = nextScrolled
  }
}

function onWindowPageHide() {
  if (pendingThemePersist !== null) {
    persistTheme(pendingThemePersist)
    pendingThemePersist = null
  }
}

watch(
  () => route.fullPath,
  () => {
    closeMobileMenu(false)
    closeLangModal(false)
    servicesOpen.value = false
  },
)

onMounted(() => {
  try {
    const saved = localStorage.getItem('ekal-theme') || 'light'
    isDark.value = document.documentElement.classList.contains('dark') || saved === 'dark'
  } catch {
    isDark.value = document.documentElement.classList.contains('dark')
  }
  scrolled.value = window.scrollY > 32
  window.addEventListener('scroll', onWindowScroll, { passive: true })
  window.addEventListener('pagehide', onWindowPageHide)
  document.addEventListener('keydown', onDocumentKeydown)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onWindowScroll)
  window.removeEventListener('pagehide', onWindowPageHide)
  document.removeEventListener('keydown', onDocumentKeydown)
  if (themeFallbackTimer !== null) {
    window.clearTimeout(themeFallbackTimer)
    themeFallbackTimer = null
  }
  if (activeThemeAnimation) {
    try {
      activeThemeAnimation.cancel()
    } catch {
      // Ignore cancellation errors on teardown.
    }
    activeThemeAnimation = null
  }
})
</script>

<template>
  <header class="site-header fixed inset-x-0 top-0 z-40 safe-top">
    <nav
      id="main-nav"
      :class="['site-navigation flex items-center justify-between', { 'nav-scrolled': scrolled }]"
    >
      <NuxtLink
        :to="lp('/')"
        class="cursor-interactive flex items-center rounded-full px-1 py-0.5 transition text-foreground min-h-[44px]"
      >
        <img
          src="/logo_mobile.webp"
          alt="Ekalliptus Digital"
          width="200"
          height="133"
          class="h-[44px] sm:h-[48px] w-auto transition-opacity hover:opacity-90 invert dark:invert-0"
          loading="eager"
          fetchpriority="high"
          decoding="async"
        />
      </NuxtLink>

      <div id="desktop-nav" class="hidden items-center gap-0.5 md:flex">
        <template v-for="item in sectionLinks" :key="item.key">
          <div
            v-if="item.dropdown"
            ref="servicesGroupRef"
            class="relative group"
            @mouseenter="servicesOpen = true"
            @mouseleave="servicesOpen = false"
            @focusin="servicesOpen = true"
            @focusout="onServicesFocusOut"
          >
            <button
              type="button"
              class="nav-link cursor-interactive rounded-full px-3 py-1 text-[13px] font-medium text-foreground/80 transition hover:bg-foreground/10 hover:text-foreground"
              :data-hash="item.hash"
              aria-haspopup="true"
              :aria-expanded="servicesOpen ? 'true' : 'false'"
              @click="handleHashAction(item.hash)"
            >
              {{ t(`nav.${item.key}`) }}
            </button>
            <div
              class="absolute left-1/2 top-full -translate-x-1/2 mt-2 w-60 rounded-2xl glass-panel border border-border/20 p-2 opacity-0 invisible -translate-y-2 group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50"
            >
              <NuxtLink
                v-for="s in serviceItems"
                :key="s.key"
                :to="lp(s.href)"
                class="service-link relative block overflow-hidden rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/80 transition-colors duration-500"
              >
                <span class="relative z-10 truncate">{{ t(`services.cards.${s.key}.title`) }}</span>
              </NuxtLink>
            </div>
          </div>

          <NuxtLink
            v-else-if="item.external"
            :to="item.fixedLocale ? item.href! : lp(item.href!)"
            class="nav-link cursor-interactive rounded-full px-3 py-1 text-[13px] font-medium text-foreground/80 transition hover:bg-foreground/10 hover:text-foreground"
          >
            {{ t(`nav.${item.key}`) }}
          </NuxtLink>

          <button
            v-else-if="isHomePage"
            type="button"
            :data-hash="item.hash"
            class="nav-link cursor-interactive rounded-full px-3 py-1 text-[13px] font-medium text-foreground/80 transition hover:bg-foreground/10 hover:text-foreground"
            @click="handleHashAction(item.hash)"
          >
            {{ t(`nav.${item.key}`) }}
          </button>

          <NuxtLink
            v-else
            :to="`${lp('/')}${item.hash}`"
            class="nav-link cursor-interactive rounded-full px-3 py-1 text-[13px] font-medium text-foreground/80 transition hover:bg-foreground/10 hover:text-foreground"
          >
            {{ t(`nav.${item.key}`) }}
          </NuxtLink>
        </template>
      </div>

      <div class="flex items-center gap-1.5">
        <button
          id="theme-toggle"
          type="button"
          class="cursor-interactive hidden h-11 w-11 items-center justify-center rounded-full transition-transform duration-150 hover:bg-card/20 active:scale-95 md:flex"
          aria-label="Toggle theme"
          @click="toggleTheme"
        >
          <Moon v-if="!isDark" class="h-[17px] w-[17px]" aria-hidden="true" />
          <Sun v-else class="h-[17px] w-[17px]" aria-hidden="true" />
        </button>

        <button
          id="lang-toggle"
          ref="langToggleRef"
          type="button"
          class="cursor-interactive hidden min-h-[44px] items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium transition hover:bg-card/20 md:flex"
          aria-label="Change language"
          aria-controls="language-modal"
          :aria-expanded="langModalOpen ? 'true' : 'false'"
          @click="openLangModal"
        >
          <img :src="currentLanguage.flag" alt="" width="20" height="15" class="shrink-0" decoding="async" />
          <span class="hidden lg:inline text-xs">{{ currentLanguage.nativeName }}</span>
          <Languages class="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          id="mobile-menu-toggle"
          ref="mobileToggleRef"
          type="button"
          class="cursor-interactive flex h-11 w-11 items-center justify-center rounded-full glass-panel transition md:hidden"
          aria-label="Toggle menu"
          aria-controls="mobile-menu"
          :aria-expanded="menuOpen ? 'true' : 'false'"
          @click="toggleMobileMenu"
        >
          <Menu v-if="!menuOpen" class="h-5 w-5" aria-hidden="true" />
          <X v-else class="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </nav>
    <div
      class="scroll-progress-track"
      aria-hidden="true"
    >
      <div
        class="scroll-progress-bar"
        :style="{ transform: `scale3d(${scrollProgress}, 1, 1)` }"
      />
    </div>
  </header>

  <div
    v-if="menuOpen"
    id="mobile-backdrop"
    class="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
    @click="closeMobileMenu(true)"
  />

  <div
    v-if="menuOpen"
    id="mobile-menu"
    ref="mobileMenuRef"
    class="fixed inset-x-2 top-2 z-40 max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-2xl border border-border bg-card p-3 shadow-lg md:hidden custom-scrollbar safe-top"
  >
    <div class="flex items-center justify-end mb-1">
      <button
        id="mobile-menu-close"
        type="button"
        class="cursor-interactive flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-accent"
        aria-label="Close menu"
        @click="closeMobileMenu(true)"
      >
        <X class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>

    <nav class="flex flex-col gap-1" aria-label="Mobile navigation">
      <template v-for="item in sectionLinks" :key="`mobile-${item.key}`">
        <template v-if="item.dropdown">
          <button
            v-if="isHomePage"
            type="button"
            :data-hash="item.hash"
            class="nav-link cursor-interactive min-h-[44px] rounded-lg px-4 py-3 text-left text-sm font-medium text-foreground/80 transition hover:bg-accent hover:text-foreground active:bg-accent/80"
            @click="handleHashAction(item.hash)"
          >
            {{ t(`nav.${item.key}`) }}
          </button>
          <NuxtLink
            v-else
            :to="`${lp('/')}${item.hash}`"
            class="nav-link cursor-interactive min-h-[44px] flex items-center rounded-lg px-4 py-3 text-left text-sm font-medium text-foreground/80 transition hover:bg-accent hover:text-foreground active:bg-accent/80"
            @click="closeMobileMenu(false)"
          >
            {{ t(`nav.${item.key}`) }}
          </NuxtLink>

          <div class="ml-4 flex flex-col gap-1 mb-1">
            <NuxtLink
              v-for="s in serviceItems"
              :key="`mobile-svc-${s.key}`"
              :to="lp(s.href)"
              class="min-h-[44px] flex items-center rounded-lg px-3 py-2 text-xs text-foreground/70 hover:bg-accent hover:text-foreground transition"
              @click="closeMobileMenu(false)"
            >
              {{ t(`services.cards.${s.key}.title`) }}
            </NuxtLink>
          </div>
        </template>

        <NuxtLink
          v-else-if="item.external"
          :to="item.fixedLocale ? item.href! : lp(item.href!)"
          class="nav-link cursor-interactive min-h-[44px] flex items-center rounded-lg px-4 py-3 text-left text-sm font-medium text-foreground/80 transition hover:bg-accent hover:text-foreground active:bg-accent/80"
          @click="closeMobileMenu(false)"
        >
          {{ t(`nav.${item.key}`) }}
        </NuxtLink>

        <button
          v-else-if="isHomePage"
          type="button"
          :data-hash="item.hash"
          class="nav-link cursor-interactive min-h-[44px] rounded-lg px-4 py-3 text-left text-sm font-medium text-foreground/80 transition hover:bg-accent hover:text-foreground active:bg-accent/80"
          @click="handleHashAction(item.hash)"
        >
          {{ t(`nav.${item.key}`) }}
        </button>

        <NuxtLink
          v-else
          :to="`${lp('/')}${item.hash}`"
          class="nav-link cursor-interactive min-h-[44px] flex items-center rounded-lg px-4 py-3 text-left text-sm font-medium text-foreground/80 transition hover:bg-accent hover:text-foreground active:bg-accent/80"
          @click="closeMobileMenu(false)"
        >
          {{ t(`nav.${item.key}`) }}
        </NuxtLink>
      </template>
    </nav>

    <div class="my-2 border-t border-border" />

    <div class="space-y-2">
      <span class="px-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {{ t('nav.language') }}
      </span>
      <div class="grid grid-cols-2 gap-2 px-1">
        <template v-for="lang in languages" :key="`mobile-lang-${lang.code}`">
          <button
            v-if="isBlogRoute && lang.code !== 'id'"
            type="button"
            disabled
            :title="blogUnavailableNotice"
            :aria-label="blogUnavailableNotice"
            aria-disabled="true"
            :data-lang="lang.code"
            class="lang-btn min-h-[44px] flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm opacity-40 cursor-not-allowed"
          >
            <img :src="lang.flag" alt="" width="24" height="18" class="shrink-0" loading="lazy" decoding="async" />
            <span class="text-xs truncate">{{ lang.name }}</span>
          </button>
          <NuxtLink
            v-else
            :to="localizedPath(publicPathname, lang.code)"
            :data-lang="lang.code"
            :data-active="lang.code === locale"
            :class="[
              'lang-btn min-h-[44px] flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm transition active:scale-[0.98]',
              { 'language-active': lang.code === locale },
            ]"
            @click="closeMobileMenu(false)"
          >
            <img :src="lang.flag" alt="" width="24" height="18" class="shrink-0" loading="lazy" decoding="async" />
            <span class="text-xs truncate">{{ lang.name }}</span>
          </NuxtLink>
        </template>
      </div>
    </div>

    <div class="my-2 border-t border-border" />

    <NuxtLink
      :to="lp('/order')"
      class="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 active:bg-primary/80 min-h-[44px]"
      @click="closeMobileMenu(false)"
    >
      {{ t('nav.consultation') }}
      <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
    </NuxtLink>

    <button
      id="mobile-theme-toggle"
      type="button"
      class="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-border py-3 text-sm font-medium transition cursor-interactive hover:bg-accent active:bg-accent/80 min-h-[44px]"
      @click="toggleTheme"
    >
      <Moon v-if="!isDark" class="h-4 w-4" aria-hidden="true" />
      <Sun v-else class="h-4 w-4" aria-hidden="true" />
      <span class="theme-text">{{ isDark ? t('nav.lightMode') : t('nav.darkMode') }}</span>
    </button>
  </div>

  <div
    v-if="langModalOpen"
    id="language-backdrop"
    class="fixed inset-0 z-50 modal-backdrop"
    @click="closeLangModal(true)"
  />

  <div
    v-if="langModalOpen"
    id="language-modal"
    ref="langModalRef"
    role="dialog"
    aria-modal="true"
    aria-labelledby="lang-modal-title"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    @keydown="handleLangModalKeydown"
    @click.self="closeLangModal(true)"
  >
    <div class="w-full max-w-sm rounded-2xl language-modal p-6 shadow-2xl">
      <div class="flex items-center justify-between mb-4">
        <h3 id="lang-modal-title" class="text-lg font-semibold text-foreground">
          {{ t('nav.selectLanguage') || 'Select Language' }}
        </h3>
        <button
          id="close-lang-modal"
          type="button"
          :aria-label="t('nav.closeModal')"
          class="h-11 w-11 rounded-full flex items-center justify-center cursor-interactive hover:bg-card/20"
          @click="closeLangModal(true)"
        >
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <template v-for="lang in languages" :key="`modal-lang-${lang.code}`">
          <button
            v-if="isBlogRoute && lang.code !== 'id'"
            type="button"
            disabled
            :title="blogUnavailableNotice"
            :aria-label="blogUnavailableNotice"
            aria-disabled="true"
            :data-lang="lang.code"
            class="lang-modal-btn language-button group min-h-[44px] flex flex-col items-center gap-2 rounded-xl px-3 py-4 text-center opacity-40 cursor-not-allowed"
          >
            <img :src="lang.flag" alt="" width="40" height="30" class="shrink-0" loading="lazy" decoding="async" />
            <div class="flex flex-col items-center">
              <span class="text-sm font-medium leading-tight">{{ lang.nativeName }}</span>
              <span class="text-xs text-muted-foreground leading-tight">{{ lang.name }}</span>
            </div>
          </button>
          <NuxtLink
            v-else
            :to="localizedPath(publicPathname, lang.code)"
            :data-lang="lang.code"
            :data-active="lang.code === locale"
            :class="[
              'lang-modal-btn language-button group min-h-[44px] flex flex-col items-center gap-2 rounded-xl px-3 py-4 text-center transition-all duration-300',
              { 'language-active': lang.code === locale },
            ]"
            @click="closeLangModal(false)"
          >
            <img
              :src="lang.flag"
              alt=""
              width="40"
              height="30"
              class="shrink-0 group-hover:scale-110 transition-transform duration-300"
              loading="lazy"
              decoding="async"
            />
            <div class="flex flex-col items-center">
              <span class="text-sm font-medium leading-tight">{{ lang.nativeName }}</span>
              <span class="text-xs text-muted-foreground leading-tight">{{ lang.name }}</span>
            </div>
          </NuxtLink>
        </template>
      </div>

      <div class="mt-4 text-center">
        <p class="text-xs text-muted-foreground">
          {{ t('nav.languageHint') || 'Language preference will be saved automatically' }}
        </p>
      </div>
    </div>
  </div>
</template>
