<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  status: string
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  className: '',
})

const statusMap: Record<string, { token: string; label: string }> = {
  new: { token: 'new', label: 'Baru' },
  contacted: { token: 'contacted', label: 'Dihubungi' },
  in_progress: { token: 'processing', label: 'Dikerjakan' },
  done: { token: 'won', label: 'Selesai' },
  cancelled: { token: 'lost', label: 'Dibatalkan' },
  pending: { token: 'pending', label: 'Pending' },
  processing: { token: 'processing', label: 'Diproses' },
  paid: { token: 'paid', label: 'Lunas' },
  failed: { token: 'failed', label: 'Gagal' },
  expired: { token: 'lost', label: 'Kedaluwarsa' },
  refunded: { token: 'new', label: 'Refund' },
  qualified: { token: 'qualified', label: 'Qualified' },
  proposal: { token: 'proposal', label: 'Proposal' },
  negotiation: { token: 'negotiation', label: 'Negosiasi' },
  won: { token: 'won', label: 'Won' },
  lost: { token: 'lost', label: 'Lost' },
  published: { token: 'paid', label: 'Published' },
  draft: { token: 'new', label: 'Draft' },
  archived: { token: 'proposal', label: 'Archived' },
}

const entry = computed(() => {
  const key = String(props.status ?? '').toLowerCase().trim()
  return statusMap[key] ?? { token: 'info', label: props.status || '-' }
})
</script>

<template>
  <span
    :class="['inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium', className]"
    :style="{
      backgroundColor: `hsl(var(--status-${entry.token}) / 0.14)`,
      color: `hsl(var(--status-${entry.token}))`,
    }"
  >
    <span
      class="h-1.5 w-1.5 rounded-full"
      :style="{ backgroundColor: `hsl(var(--status-${entry.token}))` }"
    />
    {{ entry.label }}
  </span>
</template>
