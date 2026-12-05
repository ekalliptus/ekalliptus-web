<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { navigateTo, useHead, useRoute } from '#imports'
import {
  BarChart3,
  CheckSquare,
  Columns3,
  CreditCard,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  ShoppingCart,
  Sun,
  Ticket,
  User,
  Users,
  X,
} from 'lucide-vue-next'
import { useAdminSession } from '~/composables/useAdminSession'

useHead({
  bodyAttrs: {
    'data-admin': 'true',
  },
})

const primaryLinks = [
  { key: 'dashboard', href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { key: 'orders', href: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
  { key: 'pipeline', href: '/admin/pipeline', icon: Columns3, label: 'Pipeline' },
  { key: 'consultations', href: '/admin/consultations', icon: MessageSquare, label: 'Live Chat' },
  { key: 'blog', href: '/admin/blog', icon: FileText, label: 'Blog' },
]

const businessLinks = [
  { key: 'customers', href: '/admin/customers', icon: Users, label: 'Customers', disabled: false, disabledReason: '' },
  {
    key: 'payments',
    href: '/admin/payments',
    icon: CreditCard,
    label: 'Payments',
    disabled: true,
    disabledReason: 'Order tanpa pembayaran online',
  },
  {
    key: 'vouchers',
    href: '/admin/vouchers',
    icon: Ticket,
    label: 'Vouchers',
    disabled: true,
    disabledReason: 'Order tanpa harga',
  },
  {
    key: 'activities',
    href: '/admin/activities',
    icon: CheckSquare,
    label: 'Activities',
    disabled: true,
    disabledReason: 'Tidak ada input dari public',
  },
  {
    key: 'reports',
    href: '/admin/reports',
    icon: BarChart3,
    label: 'Reports',
    disabled: true,
    disabledReason: 'Metric dari payment yang nonaktif',
  },
  { key: 'audit', href: '/admin/audit-logs', icon: History, label: 'Audit Logs', disabled: false, disabledReason: '' },
  { key: 'settings', href: '/admin/settings', icon: Settings, label: 'Settings', disabled: false, disabledReason: '' },
]

const session = useAdminSession()
const route = useRoute()

const menuOpen = ref(false)
const isDark = ref(true)
const loggingOut = ref(false)

const role = computed(() => session.value?.role ?? '')

function canSee(key: string): boolean {
  const r = role.value
  if (r === 'owner' || r === 'admin') return true
  if (key === 'dashboard') return true
  if (key === 'blog') return r === 'editor'
  if (key === 'vouchers' || key === 'payments' || key === 'reports') return r === 'finance'
  if (key === 'consultations') return r === 'cs'
  if (key === 'orders' || key === 'customers' || key === 'pipeline' || key === 'activities') {
    return r === 'finance' || r === 'cs' || r === 'tech'
  }
  return false
}

const visiblePrimary = computed(() => primaryLinks.filter((l) => canSee(l.key)))
const visibleBusiness = computed(() => businessLinks.filter((l) => canSee(l.key)))

function isActivePath(href: string): boolean {
  return href === '/admin' ? route.path === href : route.path.startsWith(href)
}

const pageTitle = computed(
  () =>
    primaryLinks.find((l) => isActivePath(l.href))?.label ||
    businessLinks.find((l) => isActivePath(l.href))?.label ||
    'Dashboard',
)

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

async function handleLogout() {
  if (loggingOut.value) return
  if (!window.confirm('Are you sure you want to logout?')) return

  loggingOut.value = true
  try {
    await fetch('/api/admin/auth/logout', { method: 'POST' })
  } finally {
    session.value = null
    menuOpen.value = false
    loggingOut.value = false
    await navigateTo('/admin/login')
  }
}

let isDarkState = true
let pendingPersist: string | null = null
let activeAnimation: Animation | null = null
let fallbackTimer: number | null = null
let transitionSeq = 0

function persistTheme(mode: string) {
  try {
    localStorage.setItem('ekal-theme', mode)
  } catch {
    // Ignore storage failures in private browsing.
  }
}

function flushPendingPersist() {
  if (pendingPersist !== null) {
    persistTheme(pendingPersist)
    pendingPersist = null
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
  }
}

onMounted(() => {
  let initialTheme = 'dark'
  try {
    initialTheme = localStorage.getItem('ekal-theme') || 'dark'
  } catch {
    initialTheme = 'dark'
  }
  const initialDark = initialTheme === 'dark'
  isDarkState = initialDark
  isDark.value = initialDark
  document.documentElement.classList.toggle('dark', initialDark)

  window.addEventListener('pagehide', flushPendingPersist)
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('pagehide', flushPendingPersist)
  window.removeEventListener('keydown', handleKeydown)
  flushPendingPersist()
  if (fallbackTimer !== null) {
    window.clearTimeout(fallbackTimer)
    fallbackTimer = null
  }
  try {
    activeAnimation?.cancel()
  } catch {
    // Ignore animation cancellation errors on teardown.
  }
  activeAnimation = null
  document.documentElement.classList.remove('theme-switching')
})

function toggleTheme(event: MouseEvent) {
  const nextDark = !isDarkState
  const nextMode = nextDark ? 'dark' : 'light'
  isDarkState = nextDark

  const root = document.documentElement
  const doc = document as Document & {
    startViewTransition?: (updateCallback: () => Promise<void> | void) => {
      ready: Promise<void>
      finished: Promise<void>
    }
  }

  const vw = Math.max(window.innerWidth, root.clientWidth)
  const vh = Math.max(window.innerHeight, root.clientHeight, window.visualViewport?.height ?? 0)
  const target = event.currentTarget as HTMLElement | null
  const rect = target?.getBoundingClientRect?.()
  const x = Math.round(rect ? rect.left + rect.width / 2 : vw - 40)
  const y = Math.round(rect ? rect.top + rect.height / 2 : 32)
  const baseRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y))
  const maxRadius = Math.ceil(baseRadius * 1.1 + 48)

  if (typeof doc.startViewTransition === 'function') {
    const seq = ++transitionSeq
    try {
      try {
        activeAnimation?.cancel()
      } catch {
        // Ignore animation cancellation errors on aborted transitions.
      }
      activeAnimation = null
      pendingPersist = nextMode

      const transition = doc.startViewTransition(async () => {
        root.classList.add('theme-switching')
        root.classList.toggle('dark', nextDark)
        isDark.value = nextDark
        await nextTick()
      })

      void transition.ready
        .then(() => {
          if (transitionSeq !== seq) return
          activeAnimation = root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${maxRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 420,
              easing: 'cubic-bezier(0.32, 0, 0.68, 1)',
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
          if (transitionSeq === seq) {
            root.classList.remove('theme-switching')
            activeAnimation = null
            if (pendingPersist !== null) {
              persistTheme(pendingPersist)
              pendingPersist = null
            }
          }
        })
      return
    } catch {
      if (transitionSeq === seq) {
        root.classList.remove('theme-switching')
        activeAnimation = null
      }
    }
  }

  root.classList.remove('theme-switching')
  if (fallbackTimer !== null) {
    window.clearTimeout(fallbackTimer)
  }
  root.classList.add('theme-transitioning')
  root.classList.toggle('dark', nextDark)
  isDark.value = nextDark
  persistTheme(nextMode)
  pendingPersist = null
  fallbackTimer = window.setTimeout(() => {
    root.classList.remove('theme-transitioning')
    fallbackTimer = null
  }, 300)
}
</script>

<template>
  <div class="bg-background text-foreground min-h-screen font-sans" data-admin="true">
    <div
      v-if="menuOpen"
      class="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
      @click="menuOpen = false"
    />

    <div
      :class="[
        'fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] overflow-y-auto glass-panel border-r border-border p-4 md:hidden custom-scrollbar transition-transform duration-300',
        menuOpen ? 'translate-x-0' : '-translate-x-full',
      ]"
    >
      <div class="flex items-center justify-between mb-4 px-1">
        <NuxtLink
          to="/admin"
          class="flex min-h-[44px] items-center gap-2"
          @click="menuOpen = false"
        >
          <img
            src="/logo_mobile.webp"
            alt="Ekalliptus Digital"
            width="32"
            height="21"
            class="h-8 w-auto invert dark:invert-0"
          />
          <span class="font-semibold text-sm">Admin</span>
        </NuxtLink>
        <button
          type="button"
          class="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer"
          aria-label="Close menu"
          @click="menuOpen = false"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <nav class="flex flex-col gap-0.5">
        <NuxtLink
          v-for="link in visiblePrimary"
          :key="link.key"
          :to="link.href"
          :class="[
            'flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition hover:bg-accent/40 cursor-interactive sidebar-link',
            isActivePath(link.href) ? 'active bg-primary/10 text-primary' : '',
          ]"
          @click="menuOpen = false"
        >
          <component :is="link.icon" class="h-4 w-4 flex-shrink-0" />
          {{ link.label }}
        </NuxtLink>

        <template v-if="visibleBusiness.length > 0">
          <div class="px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
            Bisnis
          </div>
          <template v-for="link in visibleBusiness" :key="link.key">
            <span
              v-if="link.disabled"
              :title="`Nonaktif: ${link.disabledReason}`"
              class="sidebar-link-disabled flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium cursor-not-allowed opacity-40"
            >
              <component :is="link.icon" class="h-4 w-4 flex-shrink-0" />
              {{ link.label }}
              <span class="ml-auto text-[9px] uppercase tracking-wide opacity-60">off</span>
            </span>
            <NuxtLink
              v-else
              :to="link.href"
              :class="[
                'flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition hover:bg-accent/40 cursor-interactive sidebar-link',
                isActivePath(link.href) ? 'active bg-primary/10 text-primary' : '',
              ]"
              @click="menuOpen = false"
            >
              <component :is="link.icon" class="h-4 w-4 flex-shrink-0" />
              {{ link.label }}
            </NuxtLink>
          </template>
        </template>
      </nav>

      <div class="mt-4 pt-4 border-t border-border">
        <div class="flex items-center gap-2.5 mb-3 px-1">
          <div class="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
            <User class="h-4 w-4 text-primary" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs font-medium truncate">{{ session?.displayName ?? 'Admin' }}</p>
            <p class="text-[10px] text-muted-foreground truncate">{{ role }}</p>
          </div>
        </div>
        <button
          type="button"
          :disabled="loggingOut"
          class="flex w-full min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-destructive transition hover:bg-destructive/10 cursor-interactive disabled:opacity-50"
          @click="handleLogout"
        >
          <LogOut class="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>

    <div class="flex min-h-screen">
      <aside class="hidden md:flex md:w-60 flex-col fixed h-full glass-panel border-r border-border overflow-hidden">
        <div class="px-5 py-4 border-b border-border">
          <NuxtLink to="/admin" class="flex min-h-[44px] items-center gap-2.5">
            <img
              src="/logo_mobile.webp"
              alt="Ekalliptus Digital"
              width="32"
              height="21"
              class="h-8 w-auto invert dark:invert-0"
            />
            <div class="leading-tight">
              <h1 class="font-semibold text-sm">Admin</h1>
              <p class="text-[10px] text-muted-foreground">Ekalliptus Digital</p>
            </div>
          </NuxtLink>
        </div>

        <nav class="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto custom-scrollbar">
          <NuxtLink
            v-for="link in visiblePrimary"
            :key="link.key"
            :to="link.href"
            :class="[
              'sidebar-link flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition hover:bg-accent/40 cursor-interactive',
              isActivePath(link.href) ? 'active bg-primary/10 text-primary' : '',
            ]"
          >
            <component :is="link.icon" class="h-4 w-4 flex-shrink-0" />
            {{ link.label }}
          </NuxtLink>

          <div
            v-if="visibleBusiness.length > 0"
            class="px-3 pt-5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60"
          >
            Bisnis
          </div>

          <template v-for="link in visibleBusiness" :key="link.key">
            <span
              v-if="link.disabled"
              :title="`Nonaktif: ${link.disabledReason}`"
              class="sidebar-link-disabled flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium cursor-not-allowed opacity-40"
            >
              <component :is="link.icon" class="h-4 w-4 flex-shrink-0" />
              {{ link.label }}
              <span class="ml-auto text-[9px] uppercase tracking-wide opacity-60">off</span>
            </span>
            <NuxtLink
              v-else
              :to="link.href"
              :class="[
                'sidebar-link flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition hover:bg-accent/40 cursor-interactive',
                isActivePath(link.href) ? 'active bg-primary/10 text-primary' : '',
              ]"
            >
              <component :is="link.icon" class="h-4 w-4 flex-shrink-0" />
              {{ link.label }}
            </NuxtLink>
          </template>
        </nav>

        <div class="px-3 py-3 border-t border-border">
          <div class="flex items-center gap-2.5 mb-2">
            <div class="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <User class="h-4 w-4 text-primary" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-medium truncate">{{ session?.displayName ?? 'Admin User' }}</p>
              <p class="text-[10px] text-muted-foreground truncate">{{ session?.user.email ?? '' }}</p>
            </div>
          </div>
          <button
            type="button"
            :disabled="loggingOut"
            class="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border px-3 py-1.5 text-[13px] font-medium text-destructive transition hover:bg-destructive/10 cursor-interactive disabled:opacity-50"
            @click="handleLogout"
          >
            <LogOut class="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      <div class="flex-1 md:ml-60 min-w-0">
        <header class="sticky top-0 z-30 glass-panel border-b border-border">
          <div class="flex items-center justify-between px-4 sm:px-6 h-14">
            <div class="flex items-center gap-3 min-w-0">
              <button
                type="button"
                class="md:hidden min-h-[44px] min-w-[44px] rounded-full glass-panel flex items-center justify-center cursor-pointer hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition"
                aria-label="Toggle menu"
                @click="menuOpen = !menuOpen"
              >
                <Menu class="h-4 w-4" />
              </button>
              <h1 id="page-title" class="text-base font-semibold tracking-tight truncate">
                {{ pageTitle }}
              </h1>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                class="min-h-[44px] min-w-[44px] rounded-full glass-panel flex items-center justify-center hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer"
                aria-label="Toggle theme"
                @click="toggleTheme"
              >
                <Sun v-if="isDark" class="h-4 w-4" />
                <Moon v-else class="h-4 w-4" />
              </button>

              <div class="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-pill">
                <div class="h-1.5 w-1.5 rounded-full bg-primary" />
                <span class="text-[11px] font-medium">Online</span>
              </div>
            </div>
          </div>
        </header>

        <main class="p-4 sm:p-6">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>
