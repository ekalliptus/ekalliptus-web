<script setup lang="ts">
import { computed } from 'vue'

interface SeriesPoint {
  day: string
  value: number
}

interface Props {
  series: SeriesPoint[]
  height?: number
}

const props = withDefaults(defineProps<Props>(), {
  height: 240,
})

const padTop = 16
const padBottom = 32
const barGap = 8
const labelLocale = 'id-ID'
const colWidth = 60

const maxVal = computed(() => Math.max(...props.series.map((s) => s.value), 1))

const friendlyMax = computed(() => {
  const m = maxVal.value
  if (m === 0) return 1
  const exp = Math.pow(10, Math.floor(Math.log10(m)))
  return Math.ceil(m / exp) * exp
})

const svgWidth = computed(() => (props.series.length || 1) * colWidth)

const gridLines = computed(() =>
  [0, 0.25, 0.5, 0.75, 1].map((p) => ({
    p,
    y: padTop + (props.height - padTop - padBottom) * (1 - p),
  })),
)

function fmtCurrency(n: number): string {
  return new Intl.NumberFormat(labelLocale, {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n)
}

function fmtShort(n: number): string {
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}jt`
  if (n >= 1_000) return `Rp ${Math.round(n / 1_000)}rb`
  return `Rp ${n}`
}

const bars = computed(() => {
  const innerW = colWidth - barGap * 2
  const usableH = props.height - padTop - padBottom

  return props.series.map((point, i) => {
    const x = i * colWidth + barGap
    const h = friendlyMax.value > 0 ? (point.value / friendlyMax.value) * usableH : 0
    const y = padTop + usableH - h
    const dateObj = new Date(point.day)
    const dayLabel = dateObj.toLocaleDateString(labelLocale, { weekday: 'short' })
    const title = `${dateObj.toLocaleDateString(labelLocale, { weekday: 'long', day: 'numeric', month: 'short' })}: ${fmtCurrency(point.value)}`

    return {
      day: point.day,
      x,
      y,
      width: innerW,
      height: Math.max(h, 2),
      labelX: x + innerW / 2,
      labelY: props.height - padBottom + 18,
      dayLabel,
      title,
    }
  })
})
</script>

<template>
  <div class="revenue-chart relative w-full" :style="{ height: `${height}px` }">
    <svg
      role="img"
      aria-label="Revenue chart"
      :viewBox="`0 0 ${svgWidth} ${height}`"
      preserveAspectRatio="none"
      class="w-full h-full overflow-visible"
    >
      <defs>
        <linearGradient id="revBar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="hsl(var(--accent-2))" />
          <stop offset="55%" stop-color="hsl(var(--primary))" />
          <stop offset="100%" stop-color="hsl(var(--accent))" />
        </linearGradient>
      </defs>

      <line
        v-for="line in gridLines"
        :key="line.p"
        x1="0"
        :x2="svgWidth"
        :y1="line.y"
        :y2="line.y"
        stroke="hsl(var(--border))"
        stroke-width="1"
        :stroke-dasharray="line.p === 0 ? '0' : '3 3'"
        opacity="0.5"
      />

      <g v-for="bar in bars" :key="bar.day" class="bar-group group cursor-pointer">
        <title>{{ bar.title }}</title>
        <rect
          :x="bar.x"
          :y="bar.y"
          :width="bar.width"
          :height="bar.height"
          rx="6"
          ry="6"
          class="bar fill-[url(#revBar)] opacity-80 group-hover:opacity-100 transition-opacity duration-200"
          style="transform-origin: bottom"
        />
        <text
          :x="bar.labelX"
          :y="bar.labelY"
          text-anchor="middle"
          class="day-label fill-[hsl(var(--muted-foreground))] text-[11px]"
        >
          {{ bar.dayLabel }}
        </text>
      </g>
    </svg>

    <div
      class="chart-yaxis-hint absolute left-0 right-0 flex flex-col justify-between pointer-events-none text-[10px] text-[hsl(var(--muted-foreground))] pl-0.5 tabular-nums"
      style="top: 16px; bottom: 32px"
    >
      <span>{{ fmtShort(friendlyMax) }}</span>
      <span>{{ fmtShort(0) }}</span>
    </div>
  </div>
</template>
