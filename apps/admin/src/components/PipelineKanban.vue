<script setup lang="ts">
import { nextTick, onUnmounted, ref, watch } from 'vue'
import type { Lead, LeadStage } from '@ekalliptus/core'
import { LEAD_STAGE_LABELS, LEAD_STAGE_ORDER, formatIDR } from '@ekalliptus/core'

interface Props {
  board: Record<LeadStage, Lead[]>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'lead-updated'): void
}>()

const SERVICE_LABEL: Record<string, string> = {
  website: 'Web',
  mobile: 'Mobile',
  service_device: 'Maintenance',
}

function cloneBoard(source: Record<LeadStage, Lead[]>): Record<LeadStage, Lead[]> {
  const result = {} as Record<LeadStage, Lead[]>
  for (const stage of LEAD_STAGE_ORDER) {
    result[stage] = [...(source[stage] ?? [])]
  }
  return result
}

const boardState = ref<Record<LeadStage, Lead[]>>(cloneBoard(props.board))
const draggedId = ref<string | null>(null)
const draggedStage = ref<LeadStage | null>(null)
const activeDragCol = ref<LeadStage | null>(null)

const editingLead = ref<Lead | null>(null)
const editDialogRef = ref<HTMLDialogElement | null>(null)
const submitting = ref(false)
const editForm = ref({
  name: '',
  whatsapp: '',
  company: '',
  service_interest: '',
  estimated_value: '',
  notes: '',
})

const toastMsg = ref<string | null>(null)
const toastError = ref(false)
let toastTimer: ReturnType<typeof setTimeout> | null = null

watch(
  () => props.board,
  (nextBoard) => {
    boardState.value = cloneBoard(nextBoard)
  },
  { deep: true },
)

onUnmounted(() => {
  if (toastTimer !== null) {
    clearTimeout(toastTimer)
    toastTimer = null
  }
})

function fmt(n: number | null): string {
  return n ? formatIDR(n) : ''
}

function stageColor(stage: LeadStage): string {
  return `hsl(var(--status-${stage}))`
}

function showToast(msg: string, isError = false) {
  toastMsg.value = msg
  toastError.value = isError
  if (toastTimer !== null) {
    clearTimeout(toastTimer)
  }
  toastTimer = setTimeout(() => {
    toastMsg.value = null
    toastTimer = null
  }, 2500)
}

function handleDragStart(e: DragEvent, id: string, stage: LeadStage) {
  draggedId.value = id
  draggedStage.value = stage
  e.dataTransfer?.setData('text/plain', id)
  ;(e.currentTarget as HTMLElement | null)?.classList.add('moving')
}

function handleDragEnd(e: DragEvent) {
  ;(e.currentTarget as HTMLElement | null)?.classList.remove('moving')
  draggedId.value = null
  draggedStage.value = null
  activeDragCol.value = null
}

function handleDragOver(e: DragEvent, stage: LeadStage) {
  e.preventDefault()
  activeDragCol.value = stage
}

function handleDragLeave() {
  activeDragCol.value = null
}

async function handleDrop(e: DragEvent, targetStage: LeadStage) {
  e.preventDefault()
  activeDragCol.value = null
  const currentDraggedId = draggedId.value
  const currentDraggedStage = draggedStage.value
  if (!currentDraggedId || !currentDraggedStage || currentDraggedStage === targetStage) return

  try {
    const res = await fetch(`/api/admin/leads/${currentDraggedId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: targetStage }),
    })

    if (res.ok) {
      const sourceLeads = boardState.value[currentDraggedStage].filter((l) => l.id !== currentDraggedId)
      const movedLead = boardState.value[currentDraggedStage].find((l) => l.id === currentDraggedId)
      if (movedLead) {
        const updatedLead: Lead = { ...movedLead, stage: targetStage }
        const targetLeads = [...boardState.value[targetStage], updatedLead]
        boardState.value = {
          ...boardState.value,
          [currentDraggedStage]: sourceLeads,
          [targetStage]: targetLeads,
        }
      }

      showToast(`✓ Dipindah ke ${LEAD_STAGE_LABELS[targetStage]}`)
      emit('lead-updated')
    } else {
      const body = (await res.json().catch(() => ({ error: 'Gagal' }))) as { error?: string }
      showToast(`✗ Gagal: ${body.error || 'Gagal'}`, true)
    }
  } catch {
    showToast('✗ Gagal memindahkan lead', true)
  }
}

async function openEditModal(lead: Lead) {
  editingLead.value = lead
  editForm.value = {
    name: lead.name,
    whatsapp: lead.whatsapp || '',
    company: lead.company || '',
    service_interest: lead.service_interest || '',
    estimated_value: lead.estimated_value != null ? String(lead.estimated_value) : '',
    notes: lead.notes || '',
  }
  await nextTick()
  editDialogRef.value?.showModal()
}

function closeEditModal() {
  editingLead.value = null
  if (editDialogRef.value?.open) {
    editDialogRef.value.close()
  }
}

function handleDialogClose() {
  editingLead.value = null
}

async function handleEditSubmit() {
  if (!editingLead.value || submitting.value) return
  submitting.value = true

  const payload: Record<string, unknown> = {
    name: editForm.value.name,
    whatsapp: editForm.value.whatsapp,
    company: editForm.value.company,
    service_interest: editForm.value.service_interest,
    notes: editForm.value.notes,
    estimated_value: editForm.value.estimated_value ? Number(editForm.value.estimated_value) : null,
  }

  try {
    const res = await fetch(`/api/admin/leads/${editingLead.value.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      closeEditModal()
      emit('lead-updated')
    } else {
      showToast('✗ Gagal memperbarui lead', true)
    }
  } catch {
    showToast('✗ Gagal memperbarui lead', true)
  } finally {
    submitting.value = false
  }
}

async function handleDeleteLead() {
  if (!editingLead.value || submitting.value) return
  if (!window.confirm('Hapus lead ini?')) return
  submitting.value = true

  try {
    const res = await fetch(`/api/admin/leads/${editingLead.value.id}`, {
      method: 'DELETE',
    })

    if (res.ok) {
      closeEditModal()
      emit('lead-updated')
    } else {
      showToast('✗ Gagal menghapus lead', true)
    }
  } catch {
    showToast('✗ Gagal menghapus lead', true)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div id="kanban-board" class="flex gap-3 overflow-x-auto pb-4 custom-scrollbar">
    <div
      v-for="stage in LEAD_STAGE_ORDER"
      :key="stage"
      class="kanban-col flex-shrink-0 w-64 glass-panel rounded-2xl p-3"
      :data-stage="stage"
    >
      <div class="flex items-center justify-between mb-3 px-1">
        <div class="flex items-center gap-2">
          <span class="h-2 w-2 rounded-full" :style="{ background: stageColor(stage) }" />
          <span class="text-xs font-bold uppercase tracking-wider">{{ LEAD_STAGE_LABELS[stage] }}</span>
          <span class="text-xs text-muted-foreground count-badge tabular-nums">
            ({{ boardState[stage]?.length || 0 }})
          </span>
        </div>
      </div>

      <div
        :class="[
          'kanban-list space-y-2 min-h-[150px] rounded-lg p-1 transition-colors',
          activeDragCol === stage ? 'bg-primary/20 outline-dashed outline-2 outline-primary/40 outline-offset-[-2px]' : '',
        ]"
        :data-stage="stage"
        @dragover="handleDragOver($event, stage)"
        @dragleave="handleDragLeave"
        @drop="handleDrop($event, stage)"
      >
        <div
          v-if="!boardState[stage] || boardState[stage].length === 0"
          class="empty-state text-center py-6 text-xs text-muted-foreground/50 border border-dashed border-border/50 rounded-lg"
        >
          Kosong
        </div>

        <template v-else>
          <button
            v-for="lead in boardState[stage]"
            :key="lead.id"
            type="button"
            class="kanban-card w-full min-h-[44px] rounded-lg bg-card border border-border p-2.5 cursor-grab transition-all hover:shadow-md hover:border-primary/30 active:cursor-grabbing text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            draggable="true"
            :style="{ borderLeft: `3px solid ${stageColor(stage)}` }"
            @dragstart="handleDragStart($event, lead.id, stage)"
            @dragend="handleDragEnd"
            @click="openEditModal(lead)"
          >
            <div class="font-medium text-sm text-foreground">{{ lead.name }}</div>
            <div v-if="lead.service_interest" class="text-[11px] text-muted-foreground mt-0.5">
              {{ SERVICE_LABEL[lead.service_interest] ?? lead.service_interest }}
            </div>
            <div class="flex items-center justify-between mt-1.5">
              <div
                v-if="lead.estimated_value"
                class="text-[11px] font-semibold tabular-nums"
                :style="{ color: stageColor(stage) }"
              >
                {{ fmt(Number(lead.estimated_value)) }}
              </div>
              <div v-else />
              <span class="text-[10px] text-muted-foreground/60">edit</span>
            </div>
          </button>
        </template>
      </div>
    </div>

    <div
      v-if="toastMsg"
      class="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 glass-panel rounded-full px-4 py-2 text-xs font-medium shadow-lg transition-all duration-300"
      :style="{ color: toastError ? 'hsl(var(--destructive))' : 'hsl(var(--primary))' }"
    >
      {{ toastMsg }}
    </div>

    <dialog
      ref="editDialogRef"
      class="rounded-2xl p-0 backdrop:bg-black/50 max-w-[90vw] m-auto bg-transparent"
      @close="handleDialogClose"
      @cancel.prevent="closeEditModal"
    >
      <form
        v-if="editingLead"
        class="glass-panel p-5 w-[380px] max-w-[90vw] rounded-2xl"
        @submit.prevent="handleEditSubmit"
      >
        <h3 class="text-sm font-semibold mb-3">Edit Lead</h3>
        <input type="hidden" name="id" :value="editingLead.id" />
        <div class="space-y-2.5">
          <input
            name="name"
            required
            :value="editForm.name"
            placeholder="Nama"
            class="w-full min-h-[44px] rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            @input="editForm.name = ($event.target as HTMLInputElement).value"
          />
          <input
            name="whatsapp"
            :value="editForm.whatsapp"
            placeholder="WhatsApp"
            class="w-full min-h-[44px] rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            @input="editForm.whatsapp = ($event.target as HTMLInputElement).value"
          />
          <input
            name="company"
            :value="editForm.company"
            placeholder="Perusahaan"
            class="w-full min-h-[44px] rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            @input="editForm.company = ($event.target as HTMLInputElement).value"
          />
          <select
            name="service_interest"
            :value="editForm.service_interest"
            class="w-full min-h-[44px] rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            @change="editForm.service_interest = ($event.target as HTMLSelectElement).value"
          >
            <option value="">Pilih layanan...</option>
            <option value="website">Website</option>
            <option value="mobile">Mobile App</option>
            <option value="service_device">Maintenance</option>
          </select>
          <input
            name="estimated_value"
            type="number"
            :value="editForm.estimated_value"
            placeholder="Estimasi nilai (Rp)"
            class="w-full min-h-[44px] rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            @input="editForm.estimated_value = ($event.target as HTMLInputElement).value"
          />
          <textarea
            name="notes"
            :value="editForm.notes"
            placeholder="Catatan"
            rows="2"
            class="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
            @input="editForm.notes = ($event.target as HTMLTextAreaElement).value"
          />
        </div>
        <div class="mt-4 flex justify-between gap-2">
          <button
            type="button"
            :disabled="submitting"
            class="min-h-[44px] rounded-lg border border-destructive/40 text-destructive px-3 py-1.5 text-xs hover:bg-destructive/10 transition cursor-pointer disabled:opacity-50"
            @click="handleDeleteLead"
          >
            Hapus
          </button>
          <div class="flex gap-2">
            <button
              type="button"
              :disabled="submitting"
              class="min-h-[44px] rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-accent/40 transition cursor-pointer disabled:opacity-50"
              @click="closeEditModal"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="submitting"
              class="min-h-[44px] rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition cursor-pointer disabled:opacity-50"
            >
              Simpan
            </button>
          </div>
        </div>
      </form>
    </dialog>
  </div>
</template>
