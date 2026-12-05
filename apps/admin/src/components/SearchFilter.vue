<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from '#imports'
import { Search } from 'lucide-vue-next'

export interface FilterOption {
  value: string
  label: string
}

export interface FilterGroup {
  name: string
  label: string
  selected: string
  options: FilterOption[]
}

interface Props {
  placeholder?: string
  value?: string
  name?: string
  action?: string
  filters?: FilterGroup[]
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Cari...',
  value: '',
  name: 'search',
  action: '',
  filters: () => [],
})

const route = useRoute()
const router = useRouter()

const searchValue = ref('')
const filterValues = ref<Record<string, string>>({})

function readQueryParam(key: string, fallback = ''): string {
  const raw = route.query[key]
  if (Array.isArray(raw)) return raw[0] ?? fallback
  return typeof raw === 'string' ? raw : fallback
}

function syncFromRoute() {
  searchValue.value = readQueryParam(props.name, props.value)
  const next: Record<string, string> = {}
  for (const filter of props.filters) {
    next[filter.name] = readQueryParam(filter.name, filter.selected)
  }
  filterValues.value = next
}

watch(
  () => [route.query, props.filters, props.name, props.value],
  () => {
    syncFromRoute()
  },
  { immediate: true, deep: true },
)

function handleSubmit() {
  const nextQuery: Record<string, string> = {}
  for (const [key, val] of Object.entries(route.query)) {
    if (key === 'page') continue
    if (typeof val === 'string' && val !== '') {
      nextQuery[key] = val
    }
  }

  const trimmed = searchValue.value.trim()
  if (trimmed) {
    nextQuery[props.name] = trimmed
  } else {
    delete nextQuery[props.name]
  }

  for (const filter of props.filters) {
    const val = filterValues.value[filter.name] ?? ''
    if (val) {
      nextQuery[filter.name] = val
    } else {
      delete nextQuery[filter.name]
    }
  }

  const targetPath = props.action || route.path
  void router.push({ path: targetPath, query: nextQuery })
}
</script>

<template>
  <form
    class="glass-panel rounded-2xl p-4 sm:p-5 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between"
    @submit.prevent="handleSubmit"
  >
    <div class="relative w-full md:w-80">
      <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-muted-foreground">
        <Search class="h-4 w-4" />
      </span>
      <input
        type="search"
        :name="name"
        :value="searchValue"
        :placeholder="placeholder"
        class="block w-full min-h-[44px] pl-9 pr-3 py-2 text-sm bg-input border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
        @input="searchValue = ($event.target as HTMLInputElement).value"
      />
    </div>

    <div class="flex flex-wrap gap-3 w-full md:w-auto md:justify-end">
      <label
        v-for="filter in filters"
        :key="filter.name"
        class="flex items-center gap-2 text-sm"
      >
        <span class="text-muted-foreground text-xs font-medium uppercase tracking-wide hidden sm:inline">
          {{ filter.label }}
        </span>
        <select
          :name="filter.name"
          :value="filterValues[filter.name] ?? filter.selected"
          class="block min-h-[44px] rounded-xl border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          @change="filterValues[filter.name] = ($event.target as HTMLSelectElement).value"
        >
          <option v-for="opt in filter.options" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </label>

      <button
        type="submit"
        class="min-h-[44px] rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition shadow-sm cursor-pointer"
      >
        Terapkan
      </button>
    </div>
  </form>
</template>
