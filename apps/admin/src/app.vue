<script setup lang="ts">
import { useHead } from '#imports'

useHead({
  script: [
    {
      key: 'admin-theme-init',
      innerHTML:
        "try{var t=localStorage.getItem('ekal-theme')||'dark';document.documentElement.classList.toggle('dark',t==='dark')}catch(e){}",
      tagPosition: 'head',
    },
  ],
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
