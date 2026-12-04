<script setup lang="ts">
import { onMounted } from 'vue'
import { useHead } from '#imports'
import { useSiteLocale } from './composables/useSiteLocale'

const { locale } = useSiteLocale()

useHead({
  script: [
    {
      key: 'theme-init',
      innerHTML:
        "try{var t=localStorage.getItem('ekal-theme')||'light';document.documentElement.classList.toggle('dark',t==='dark')}catch(e){}",
      tagPosition: 'head',
    },
    {
      key: 'deferred-analytics',
      innerHTML: `(function(){var loaded=false;function loadThirdParty(){if(loaded)return;loaded=true;if(document.documentElement.dataset.adsense==='true'){var ads=document.createElement('script');ads.async=true;ads.crossOrigin='anonymous';ads.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9374589831001594';document.head.appendChild(ads);}window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};var ga=document.createElement('script');ga.async=true;ga.src='https://www.googletagmanager.com/gtag/js?id=G-HQL55M3RTK';ga.onload=function(){gtag('js',new Date());gtag('config','G-HQL55M3RTK',{send_page_view:true});};document.head.appendChild(ga);}var events=['scroll','click','touchstart','keydown'];function onInteract(){loadThirdParty();events.forEach(function(e){document.removeEventListener(e,onInteract,true);});}events.forEach(function(e){document.addEventListener(e,onInteract,{passive:true,capture:true});});})();`,
      tagPosition: 'head',
    },
    {
      key: 'sw-register',
      innerHTML:
        "if('serviceWorker'in navigator&&location.protocol==='https:'){var reg=function(){navigator.serviceWorker.register('/sw.js').catch(function(){})};if('requestIdleCallback'in window){requestIdleCallback(reg,{timeout:5000})}else{window.addEventListener('load',reg,{once:true})}}",
      tagPosition: 'head',
    },
  ],
})

onMounted(() => {
  const main = document.getElementById('main-content')
  if (main) {
    main.tabIndex = -1
  }
  document.querySelectorAll<HTMLImageElement>('main img[loading="lazy"]').forEach((image) => {
    const finish = () => {
      image.classList.remove('image-pending')
      image.removeAttribute('aria-busy')
    }
    image.addEventListener('load', finish, { once: true })
    image.addEventListener('error', finish, { once: true })
    if (!image.complete) {
      image.classList.add('image-pending')
      image.setAttribute('aria-busy', 'true')
    }
  })
})
</script>

<template>
  <div class="bg-background text-foreground antialiased min-h-screen">
    <a href="#main-content" class="skip-link">
      {{ locale === 'id' ? 'Langsung ke konten' : 'Skip to content' }}
    </a>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
