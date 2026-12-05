<script setup lang="ts">
export type ServiceEmblemKind =
  | 'websiteDevelopment'
  | 'mobileAppDevelopment'
  | 'websiteMaintenance'

defineProps<{
  kind: ServiceEmblemKind
}>()
</script>

<template>
  <svg
    v-if="kind === 'websiteDevelopment'"
    viewBox="0 0 40 40"
    width="38"
    height="38"
    fill="none"
    aria-hidden="true"
    class="service-emblem-svg"
  >
    <rect
      x="4.5"
      y="7"
      width="31"
      height="26"
      rx="5.5"
      fill="rgba(255, 255, 255, 0.14)"
      stroke="#ffffff"
      stroke-width="2"
    />
    <line
      x1="5.5"
      y1="14.5"
      x2="34.5"
      y2="14.5"
      stroke="rgba(255, 255, 255, 0.55)"
      stroke-width="1.6"
    />
    <circle cx="9.2" cy="10.8" r="1.3" fill="#f4cd57" />
    <circle cx="13.4" cy="10.8" r="1.3" fill="#a0ddce" />
    <circle cx="17.6" cy="10.8" r="1.3" fill="#e7e3fa" />
    <rect x="8.5" y="18" width="11.5" height="11" rx="2.5" fill="#ffffff" />
    <rect x="22.5" y="18.5" width="9" height="2.4" rx="1.2" fill="rgba(255, 255, 255, 0.72)" />
    <rect x="22.5" y="23" width="6.5" height="2.2" rx="1.1" fill="rgba(255, 255, 255, 0.45)" />
    <rect
      x="22.5"
      y="27"
      width="8.5"
      height="2.4"
      rx="1.2"
      fill="#f4cd57"
      class="service-emblem-accent"
    />
  </svg>

  <svg
    v-else-if="kind === 'mobileAppDevelopment'"
    viewBox="0 0 40 40"
    width="38"
    height="38"
    fill="none"
    aria-hidden="true"
    class="service-emblem-svg"
  >
    <rect
      x="10.5"
      y="4.5"
      width="19"
      height="31"
      rx="5.5"
      fill="#fff8df"
      stroke="#16324f"
      stroke-width="2.2"
    />
    <rect x="17" y="8" width="6" height="1.8" rx="0.9" fill="#16324f" />
    <rect x="13.5" y="12.5" width="13" height="6.8" rx="2" fill="#2455db" />
    <rect x="13.5" y="21.5" width="5.8" height="6.5" rx="1.8" fill="#147d70" />
    <rect x="20.7" y="21.5" width="5.8" height="6.5" rx="1.8" fill="rgba(22, 50, 79, 0.22)" />
    <rect x="17.2" y="31.2" width="5.6" height="1.6" rx="0.8" fill="#16324f" />
    <g class="service-emblem-accent">
      <circle cx="29.5" cy="10.5" r="4.8" fill="#2455db" stroke="#16324f" stroke-width="1.8" />
      <circle cx="29.5" cy="10.5" r="1.6" fill="#ffffff" />
    </g>
  </svg>

  <svg
    v-else
    viewBox="0 0 40 40"
    width="38"
    height="38"
    fill="none"
    aria-hidden="true"
    class="service-emblem-svg"
  >
    <path
      d="M20 4.8L32 9.5V19.2C32 27 26.8 32.8 20 35.4C13.2 32.8 8 27 8 19.2V9.5L20 4.8Z"
      fill="rgba(160, 221, 206, 0.22)"
      stroke="#ffffff"
      stroke-width="2.1"
      stroke-linejoin="round"
    />
    <path
      d="M20 7.6L29.2 11.2V19C29.2 25.1 25.2 29.8 20 32.1V7.6Z"
      fill="rgba(255, 255, 255, 0.12)"
    />
    <path
      d="M14.8 20.2L18.4 23.8L25.8 16.2"
      fill="none"
      stroke="#f4cd57"
      stroke-width="2.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="service-emblem-accent"
    />
    <circle cx="31.2" cy="8.8" r="3.2" fill="#f4cd57" stroke="#0f685d" stroke-width="1.5" />
  </svg>
</template>
