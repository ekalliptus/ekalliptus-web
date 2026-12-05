<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { Activity, Clock } from 'lucide-vue-next'
import { formatDistanceToNow } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'

interface AuditLog {
  id: string
  action: string
  table_name: string
  created_at: string
  user_id: string | null
  new_values: Record<string, any> | null
}

const logs = ref<AuditLog[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
let pollTimer: ReturnType<typeof setInterval> | null = null

async function fetchLogs() {
  try {
    const res = await fetch('/api/admin/audit-logs?page=1')
    if (!res.ok) throw new Error('Gagal memuat log aktivitas')
    const data = (await res.json()) as { logs?: AuditLog[] }
    logs.value = data.logs || []
    error.value = null
  } catch (err: unknown) {
    error.value = err instanceof Error ? err.message : 'Gagal memuat log aktivitas'
  } finally {
    loading.value = false
  }
}

function formatRelativeTime(dateStr: string): string {
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true, locale: idLocale })
}

onMounted(() => {
  void fetchLogs()
  pollTimer = setInterval(() => {
    void fetchLogs()
  }, 10000)
})

onUnmounted(() => {
  if (pollTimer !== null) {
    clearInterval(pollTimer)
    pollTimer = null
  }
})
</script>

<template>
  <div
    v-if="loading && logs.length === 0"
    class="glass-card rounded-2xl p-6 text-center text-sm text-muted-foreground animate-pulse"
  >
    Memuat aktivitas terbaru...
  </div>

  <div
    v-else-if="error && logs.length === 0"
    class="glass-card rounded-2xl p-6 text-center text-sm text-destructive"
  >
    {{ error }}
  </div>

  <div v-else class="glass-card rounded-2xl p-6 flex flex-col h-full max-h-[400px]">
    <div class="flex items-center justify-between mb-4">
      <h3 class="font-semibold flex items-center gap-2">
        <Activity class="w-4 h-4 text-primary" />
        Live Activity Log
      </h3>
      <div class="flex items-center gap-1.5 text-xs text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
        <span class="relative flex h-2 w-2">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        Monitoring
      </div>
    </div>

    <div class="overflow-y-auto pr-2 space-y-4 flex-1 custom-scrollbar">
      <p v-if="logs.length === 0" class="text-sm text-muted-foreground text-center py-4">
        Belum ada aktivitas tercatat.
      </p>

      <div
        v-for="log in logs.slice(0, 15)"
        :key="log.id"
        class="relative pl-4 border-l border-border pb-1 last:pb-0"
      >
        <div class="absolute w-2 h-2 bg-primary rounded-full -left-[5px] top-1.5" />
        <div class="text-sm font-medium">
          <span class="text-primary capitalize">{{ log.action }}</span>
          pada
          <span class="font-mono text-xs bg-muted px-1 py-0.5 rounded">{{ log.table_name }}</span>
        </div>
        <div v-if="log.new_values?.title" class="text-xs text-muted-foreground mt-0.5 line-clamp-1">
          "{{ log.new_values.title }}"
        </div>
        <div v-if="log.new_values?.name" class="text-xs text-muted-foreground mt-0.5 line-clamp-1">
          "{{ log.new_values.name }}"
        </div>
        <div class="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
          <Clock class="w-3 h-3" />
          {{ formatRelativeTime(log.created_at) }}
        </div>
      </div>
    </div>
  </div>
</template>
