<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { LEAD_STAGE_ORDER, formatIDR, type Lead, type LeadStage } from '@ekalliptus/core'
import { AlertCircle, Plus, RefreshCw } from 'lucide-vue-next'
import { definePageMeta, useAsyncData, useHead, useRequestFetch } from '#imports'

definePageMeta({
  layout: 'admin',
})

useHead({
  title: 'Pipeline | Ekalliptus Admin',
})

interface PipelineResponse {
  board: Record<LeadStage, Lead[]>
  totalLeads: number
  totalOpen: number
}

const requestFetch = useRequestFetch()

const { data, pending, error, refresh } = await useAsyncData<PipelineResponse>(
  'admin-pipeline',
  () => requestFetch<PipelineResponse>('/api/admin/pipeline'),
)

const emptyBoard = computed(
  () =>
    Object.fromEntries(LEAD_STAGE_ORDER.map((stage) => [stage, []])) as unknown as Record<
      LeadStage,
      Lead[]
    >,
)

const board = computed(() => data.value?.board ?? emptyBoard.value)
const totalLeads = computed(() => data.value?.totalLeads ?? 0)
const totalOpen = computed(() => data.value?.totalOpen ?? 0)

const dialogRef = ref<HTMLDialogElement | null>(null)
const submitting = ref(false)
const formError = ref<string | null>(null)

const newLeadForm = reactive({
  name: '',
  whatsapp: '',
  email: '',
  company: '',
  service_interest: '',
  estimated_value: '',
  notes: '',
})

function resetForm() {
  newLeadForm.name = ''
  newLeadForm.whatsapp = ''
  newLeadForm.email = ''
  newLeadForm.company = ''
  newLeadForm.service_interest = ''
  newLeadForm.estimated_value = ''
  newLeadForm.notes = ''
  formError.value = null
}

function handleOpenDialog() {
  resetForm()
  dialogRef.value?.showModal()
}

function handleCloseDialog() {
  dialogRef.value?.close()
  resetForm()
}

function handleBackdropClick(event: MouseEvent) {
  if (event.target === dialogRef.value) {
    handleCloseDialog()
  }
}

async function handleNewLeadSubmit() {
  if (submitting.value) return
  const trimmedName = newLeadForm.name.trim()
  if (!trimmedName) {
    formError.value = 'Nama lead wajib diisi.'
    return
  }

  submitting.value = true
  formError.value = null

  try {
    const res = await fetch('/api/admin/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: trimmedName,
        whatsapp: newLeadForm.whatsapp.trim() || null,
        email: newLeadForm.email.trim() || null,
        company: newLeadForm.company.trim() || null,
        service_interest: newLeadForm.service_interest || null,
        estimated_value: newLeadForm.estimated_value ? Number(newLeadForm.estimated_value) : null,
        notes: newLeadForm.notes.trim() || null,
      }),
    })

    if (!res.ok) {
      const payload = (await res.json().catch(() => ({}))) as { error?: string }
      formError.value = payload.error || 'Gagal membuat lead baru.'
      return
    }

    handleCloseDialog()
    await refresh()
  } catch {
    formError.value = 'Terjadi kesalahan koneksi.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-4 text-xs">
        <div>
          <span class="text-muted-foreground">Lead aktif</span>
          <span class="font-bold text-foreground ml-1.5 tabular-nums">{{ totalLeads }}</span>
        </div>
        <div class="hidden sm:block w-px h-4 bg-border" />
        <div class="hidden sm:block">
          <span class="text-muted-foreground">Estimasi nilai</span>
          <span class="font-bold text-primary ml-1.5 tabular-nums">
            {{ formatIDR(totalOpen) }}
          </span>
        </div>
      </div>

      <button
        type="button"
        class="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition active:scale-[0.98] cursor-pointer"
        @click="handleOpenDialog"
      >
        <Plus class="h-3.5 w-3.5" aria-hidden="true" />
        Lead Baru
      </button>
    </div>

    <div
      v-if="error && !data"
      role="alert"
      class="glass-panel rounded-2xl p-6 flex flex-col items-center text-center gap-3"
    >
      <div class="flex items-center gap-2 text-sm text-destructive">
        <AlertCircle class="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Gagal memuat papan pipeline.</span>
      </div>
      <button
        type="button"
        class="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer"
        @click="refresh()"
      >
        <RefreshCw class="h-3.5 w-3.5" aria-hidden="true" />
        Coba Lagi
      </button>
    </div>

    <div
      v-else-if="pending && !data"
      class="glass-panel rounded-2xl p-12 text-center text-sm text-muted-foreground"
      aria-busy="true"
    >
      Memuat pipeline...
    </div>

    <PipelineKanban v-else :board="board" @lead-updated="refresh()" />

    <!-- Modal: New Lead -->
    <dialog
      ref="dialogRef"
      aria-labelledby="new-lead-dialog-title"
      class="m-auto rounded-2xl p-0 bg-transparent backdrop:bg-black/50 max-w-[90vw]"
      @click="handleBackdropClick"
      @close="resetForm"
    >
      <form
        class="glass-panel p-6 w-[400px] max-w-[90vw]"
        @submit.prevent="handleNewLeadSubmit"
      >
        <h2 id="new-lead-dialog-title" class="text-base font-semibold mb-4">Lead Baru</h2>

        <div
          v-if="formError"
          role="alert"
          class="mb-3 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          <AlertCircle class="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{{ formError }}</span>
        </div>

        <div class="space-y-2.5">
          <div>
            <label for="lead-name" class="sr-only">Nama</label>
            <input
              id="lead-name"
              name="name"
              required
              placeholder="Nama"
              :value="newLeadForm.name"
              :disabled="submitting"
              class="min-h-[44px] w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              @input="newLeadForm.name = ($event.target as HTMLInputElement).value"
            />
          </div>

          <div>
            <label for="lead-whatsapp" class="sr-only">WhatsApp</label>
            <input
              id="lead-whatsapp"
              name="whatsapp"
              placeholder="WhatsApp"
              :value="newLeadForm.whatsapp"
              :disabled="submitting"
              class="min-h-[44px] w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              @input="newLeadForm.whatsapp = ($event.target as HTMLInputElement).value"
            />
          </div>

          <div>
            <label for="lead-email" class="sr-only">Email</label>
            <input
              id="lead-email"
              name="email"
              type="email"
              placeholder="Email"
              :value="newLeadForm.email"
              :disabled="submitting"
              class="min-h-[44px] w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              @input="newLeadForm.email = ($event.target as HTMLInputElement).value"
            />
          </div>

          <div>
            <label for="lead-company" class="sr-only">Perusahaan</label>
            <input
              id="lead-company"
              name="company"
              placeholder="Perusahaan"
              :value="newLeadForm.company"
              :disabled="submitting"
              class="min-h-[44px] w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              @input="newLeadForm.company = ($event.target as HTMLInputElement).value"
            />
          </div>

          <div>
            <label for="lead-service" class="sr-only">Layanan</label>
            <select
              id="lead-service"
              name="service_interest"
              :value="newLeadForm.service_interest"
              :disabled="submitting"
              class="min-h-[44px] w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              @change="
                newLeadForm.service_interest = ($event.target as HTMLSelectElement).value
              "
            >
              <option value="">Pilih layanan...</option>
              <option value="website">Website Development</option>
              <option value="mobile">Mobile App Development</option>
              <option value="service_device">Maintenance</option>
            </select>
          </div>

          <div>
            <label for="lead-estimated-value" class="sr-only">Estimasi nilai (Rp)</label>
            <input
              id="lead-estimated-value"
              name="estimated_value"
              type="number"
              placeholder="Estimasi nilai (Rp)"
              :value="newLeadForm.estimated_value"
              :disabled="submitting"
              class="min-h-[44px] w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              @input="
                newLeadForm.estimated_value = ($event.target as HTMLInputElement).value
              "
            />
          </div>

          <div>
            <label for="lead-notes" class="sr-only">Catatan</label>
            <textarea
              id="lead-notes"
              name="notes"
              placeholder="Catatan"
              rows="2"
              :value="newLeadForm.notes"
              :disabled="submitting"
              class="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 resize-none"
              @input="newLeadForm.notes = ($event.target as HTMLTextAreaElement).value"
            />
          </div>
        </div>

        <div class="mt-4 flex justify-end gap-2">
          <button
            type="button"
            :disabled="submitting"
            class="min-h-[44px] rounded-lg border border-border px-3.5 py-2 text-sm hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            @click="handleCloseDialog"
          >
            Batal
          </button>
          <button
            type="submit"
            :disabled="submitting"
            class="min-h-[44px] rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{ submitting ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </dialog>
  </div>
</template>
