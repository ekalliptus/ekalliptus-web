<script setup lang="ts">
export type TechMarkId =
  | 'nuxt'
  | 'astro'
  | 'react'
  | 'nextjs'
  | 'typescript'
  | 'tailwind'
  | 'flutter'
  | 'react-native'
  | 'nodejs'
  | 'supabase'
  | 'cloudflare'
  | 'figma'

defineProps<{
  name: TechMarkId
}>()
</script>

<template>
  <svg
    v-if="name === 'nuxt'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <path
      d="M3.2 18.5L9.4 7.4C9.8 6.7 10.8 6.7 11.2 7.4L14.2 12.8L16.3 9.2C16.7 8.5 17.7 8.5 18.1 9.2L21.5 15.6C21.9 16.3 21.4 17.1 20.6 17.1H14.5"
      stroke="#00dc82"
      stroke-width="2.1"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M3.2 18.5H13.6L10.3 12.6L6.6 18.5"
      fill="rgba(0, 220, 130, 0.2)"
      stroke="#34d399"
      stroke-width="1.8"
      stroke-linejoin="round"
    />
  </svg>

  <svg
    v-else-if="name === 'astro'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <path
      d="M8.8 16.4L11.2 5.4C11.4 4.7 12.6 4.7 12.8 5.4L15.2 16.4L12 14.3L8.8 16.4Z"
      fill="#ff5d01"
      stroke="#ff5d01"
      stroke-width="1.4"
      stroke-linejoin="round"
    />
    <path
      d="M10.1 18.2C10.9 19.7 13.1 19.7 13.9 18.2C13 17.6 11 17.6 10.1 18.2Z"
      fill="#f4cd57"
    />
  </svg>

  <svg
    v-else-if="name === 'react'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <circle cx="12" cy="12" r="2.1" fill="#38bdf8" />
    <ellipse cx="12" cy="12" rx="8.8" ry="3.4" stroke="#38bdf8" stroke-width="1.6" />
    <ellipse
      cx="12"
      cy="12"
      rx="8.8"
      ry="3.4"
      transform="rotate(60 12 12)"
      stroke="#38bdf8"
      stroke-width="1.6"
    />
    <ellipse
      cx="12"
      cy="12"
      rx="8.8"
      ry="3.4"
      transform="rotate(120 12 12)"
      stroke="#38bdf8"
      stroke-width="1.6"
    />
  </svg>

  <svg
    v-else-if="name === 'nextjs'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <circle cx="12" cy="12" r="8.8" stroke="currentColor" stroke-width="1.9" />
    <path
      d="M9 15.8V8.4L16.3 17.6"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <line
      x1="15"
      y1="8.4"
      x2="15"
      y2="13"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
    />
  </svg>

  <svg
    v-else-if="name === 'typescript'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#3178c6" />
    <path
      d="M7.2 11.4H11.6M9.4 11.4V17"
      stroke="#ffffff"
      stroke-width="1.9"
      stroke-linecap="round"
    />
    <path
      d="M17 12C16.4 11.5 15.6 11.3 14.8 11.4C13.9 11.5 13.4 12.1 13.5 12.8C13.6 13.5 14.3 13.8 15.3 14.1C16.4 14.4 17 14.9 17 15.7C17 16.5 16.2 17 15.1 17C14.2 17 13.5 16.7 13 16.2"
      stroke="#ffffff"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>

  <svg
    v-else-if="name === 'tailwind'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <path
      d="M7.5 10C8.4 7.4 10.6 6.4 13.1 7.2C14.7 7.7 15.6 9 16.6 9.6C17.8 10.3 19.2 10 20 8.8C19.1 11.4 16.9 12.4 14.4 11.6C12.8 11.1 11.9 9.8 10.9 9.2C9.7 8.5 8.3 8.8 7.5 10Z"
      fill="#06b6d4"
    />
    <path
      d="M4 15.2C4.9 12.6 7.1 11.6 9.6 12.4C11.2 12.9 12.1 14.2 13.1 14.8C14.3 15.5 15.7 15.2 16.5 14C15.6 16.6 13.4 17.6 10.9 16.8C9.3 16.3 8.4 15 7.4 14.4C6.2 13.7 4.8 14 4 15.2Z"
      fill="#06b6d4"
    />
  </svg>

  <svg
    v-else-if="name === 'flutter'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <path d="M13.6 3.5L5.5 11.6L8 14.1L18.6 3.5H13.6Z" fill="#60a5fa" />
    <path d="M13.6 11.2L9.3 15.5L13.6 19.8H18.6L14.3 15.5L18.6 11.2H13.6Z" fill="#42a5f5" />
    <path d="M9.3 15.5L11.8 18L14.3 15.5L11.8 13L9.3 15.5Z" fill="#2563eb" />
  </svg>

  <svg
    v-else-if="name === 'react-native'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <rect x="6.5" y="3.2" width="11" height="17.6" rx="2.6" stroke="#0ea5e9" stroke-width="1.8" />
    <line x1="10.2" y1="5.8" x2="13.8" y2="5.8" stroke="#0ea5e9" stroke-width="1.5" stroke-linecap="round" />
    <circle cx="12" cy="12" r="1.4" fill="#0ea5e9" />
    <ellipse cx="12" cy="12" rx="4" ry="1.8" transform="rotate(-30 12 12)" stroke="#38bdf8" stroke-width="1.3" />
    <ellipse cx="12" cy="12" rx="4" ry="1.8" transform="rotate(30 12 12)" stroke="#38bdf8" stroke-width="1.3" />
  </svg>

  <svg
    v-else-if="name === 'nodejs'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <path
      d="M12 3.2L19.6 7.6V16.4L12 20.8L4.4 16.4V7.6L12 3.2Z"
      fill="rgba(95, 160, 78, 0.16)"
      stroke="#5fa04e"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <circle cx="12" cy="12" r="2.7" fill="#5fa04e" />
  </svg>

  <svg
    v-else-if="name === 'supabase'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <path
      d="M13.2 3.5L5.8 13.4H11.8L10.8 20.5L18.2 10.6H12.2L13.2 3.5Z"
      fill="#3ecf8e"
      stroke="#3ecf8e"
      stroke-width="1.3"
      stroke-linejoin="round"
    />
  </svg>

  <svg
    v-else-if="name === 'cloudflare'"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <path
      d="M6.8 17.5H17.8C19.6 17.5 21 16.1 21 14.3C21 12.6 19.7 11.2 18 11.1C17.4 8.2 14.8 6.2 11.8 6.4C8.9 6.6 6.7 8.9 6.5 11.8C4.8 12.1 3.5 13.5 3.5 15.2C3.5 16.5 4.9 17.5 6.8 17.5Z"
      fill="rgba(243, 128, 32, 0.2)"
      stroke="#f38020"
      stroke-width="1.9"
      stroke-linejoin="round"
    />
    <line x1="15.5" y1="14.2" x2="18.2" y2="14.2" stroke="#f4cd57" stroke-width="1.8" stroke-linecap="round" />
  </svg>

  <svg
    v-else
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    aria-hidden="true"
    class="tech-mark-svg"
  >
    <rect x="7" y="3.5" width="5" height="5" rx="2.5" fill="#f24e1e" />
    <rect x="12" y="3.5" width="5" height="5" rx="2.5" fill="#ff7262" />
    <rect x="7" y="8.5" width="5" height="5" rx="2.5" fill="#a259ff" />
    <circle cx="14.5" cy="11" r="2.5" fill="#1abcfe" />
    <path d="M7 16C7 14.6 8.1 13.5 9.5 13.5H12V16C12 17.4 10.9 18.5 9.5 18.5C8.1 18.5 7 17.4 7 16Z" fill="#0acf83" />
  </svg>
</template>
