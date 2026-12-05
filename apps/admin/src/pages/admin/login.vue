<script setup lang="ts">
import { computed, ref } from 'vue'
import { AlertCircle, ArrowLeft } from 'lucide-vue-next'
import { definePageMeta, navigateTo, useHead, useRoute } from '#imports'
import { useAdminSession, type AdminClientSession } from '~/composables/useAdminSession'

definePageMeta({
  layout: false,
})

useHead({
  title: 'Admin Login | Ekalliptus Digital',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})

const route = useRoute()
const sessionState = useAdminSession()

const safeNext = computed(() => {
  const raw = typeof route.query.next === 'string' ? route.query.next : '/admin'
  return raw.startsWith('/admin') && raw !== '/admin/login' ? raw : '/admin'
})

const queryErrorMessages: Record<string, string> = {
  invalid: 'Email atau password salah.',
  server: 'Server Supabase belum dikonfigurasi. Cek SUPABASE_SERVICE_ROLE_KEY di .env.',
  no_profile:
    'User berhasil login tapi belum punya row di tabel profiles. Insert profile dengan role owner.',
  empty: 'Email dan password wajib diisi.',
}

const email = ref('')
const password = ref('')
const submitting = ref(false)
const submitError = ref<string | null>(null)

const errorMessage = computed(() => {
  if (submitError.value) return submitError.value
  const qErr = typeof route.query.error === 'string' ? route.query.error : ''
  if (!qErr) return null
  return queryErrorMessages[qErr] ?? 'Login gagal. Coba lagi.'
})

function onEmailInput(event: Event) {
  email.value = (event.target as HTMLInputElement).value
}

function onPasswordInput(event: Event) {
  password.value = (event.target as HTMLInputElement).value
}

async function handleSubmit() {
  if (submitting.value) return

  const trimmedEmail = email.value.trim()
  if (!trimmedEmail || !password.value) {
    submitError.value = 'Email dan password wajib diisi.'
    return
  }

  submitting.value = true
  submitError.value = null

  try {
    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: trimmedEmail,
        password: password.value,
        next: safeNext.value,
      }),
    })

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean
      redirectTo?: string
      error?: string
    }

    if (!res.ok || !data.ok) {
      submitError.value = data.error || 'Login gagal. Coba lagi.'
      return
    }

    try {
      const sessionRes = await $fetch<{ session: AdminClientSession | null }>('/api/admin/session')
      sessionState.value = sessionRes?.session ?? null
    } catch {
      sessionState.value = null
    }

    await navigateTo(data.redirectTo || safeNext.value, { replace: true })
  } catch {
    submitError.value = 'Terjadi kesalahan koneksi ke server.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div
    class="bg-background min-h-screen text-foreground flex items-center justify-center p-4"
    data-admin="true"
  >
    <main class="glass-panel relative z-10 w-full max-w-sm rounded-3xl p-6 sm:p-8">
      <div class="flex flex-col items-center mb-6">
        <img
          src="/logo_mobile.webp"
          alt="Ekalliptus Digital"
          width="48"
          height="32"
          fetchpriority="high"
          class="h-12 w-auto mb-4 invert dark:invert-0"
        />
        <h1 class="text-xl font-bold tracking-tight">Admin Login</h1>
        <p class="text-xs text-muted-foreground mt-0.5">Ekalliptus Digital</p>
      </div>

      <div
        v-if="errorMessage"
        role="alert"
        class="mb-4 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
      >
        <AlertCircle class="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
        <span>{{ errorMessage }}</span>
      </div>

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div>
          <label
            for="login-email"
            class="block text-[11px] font-medium text-muted-foreground uppercase tracking-wide"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            name="email"
            required
            autocomplete="username"
            :value="email"
            :disabled="submitting"
            class="mt-1.5 block min-h-[44px] w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-60 transition"
            @input="onEmailInput"
          />
        </div>

        <div>
          <label
            for="login-password"
            class="block text-[11px] font-medium text-muted-foreground uppercase tracking-wide"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            name="password"
            required
            autocomplete="current-password"
            :value="password"
            :disabled="submitting"
            class="mt-1.5 block min-h-[44px] w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-60 transition"
            @input="onPasswordInput"
          />
        </div>

        <button
          type="submit"
          :disabled="submitting"
          class="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        >
          {{ submitting ? 'Memproses...' : 'Masuk' }}
        </button>
      </form>

      <a
        href="/"
        class="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg transition"
      >
        <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
        Kembali ke beranda
      </a>
    </main>
  </div>
</template>
