import { onMounted, onUnmounted, ref, watch, type Ref } from 'vue'

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function resolveElement(raw: unknown): HTMLElement | null {
  if (!raw || typeof raw !== 'object') return null
  if (raw instanceof HTMLElement) return raw
  const maybeEl = (raw as { $el?: unknown }).$el
  return maybeEl instanceof HTMLElement ? maybeEl : null
}

/** Tracks normalized scroll progress (0..1) via passive listener and coalesced RAF for GPU scaleX bars. */
export function useScrollProgress() {
  const progress = ref(0)

  let rafId: number | null = null
  let scrollListener: (() => void) | null = null

  onMounted(() => {
    const compute = () => {
      rafId = null
      const doc = document.documentElement
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
      const ratio = window.scrollY / maxScroll
      progress.value = Math.min(1, Math.max(0, ratio))
    }

    const schedule = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(compute)
      }
    }

    compute()
    scrollListener = schedule
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
  })

  onUnmounted(() => {
    if (scrollListener) {
      window.removeEventListener('scroll', scrollListener)
      window.removeEventListener('resize', scrollListener)
    }
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
  })

  return { progress }
}

/** Damped scroll + desktop pointer parallax CSS variables for the studio hero composition stage. */
export function useHeroMotion(stageRef: Ref<HTMLElement | null>) {
  let rafId: number | null = null
  let observer: IntersectionObserver | null = null
  let onScroll: (() => void) | null = null
  let onPointerMove: ((e: PointerEvent) => void) | null = null
  let onPointerLeave: (() => void) | null = null

  onMounted(() => {
    const el = resolveElement(stageRef.value)
    if (!el) return

    const reduced = prefersReducedMotion()
    const ptrScale = reduced ? 0.45 : 1

    let inView = true
    let targetScrollY = 0
    let targetPtrX = 0
    let targetPtrY = 0
    let curScrollY = 0
    let curPtrX = 0
    let curPtrY = 0
    let lastTime = performance.now()

    const applyVars = () => {
      el.style.setProperty('--hero-scroll-y', reduced ? '0' : curScrollY.toFixed(4))
      el.style.setProperty('--hero-ptr-x', (curPtrX * ptrScale).toFixed(4))
      el.style.setProperty('--hero-ptr-y', (curPtrY * ptrScale).toFixed(4))
    }

    const updateScrollTarget = () => {
      if (reduced) {
        targetScrollY = 0
        curScrollY = 0
        return
      }
      const rect = el.getBoundingClientRect()
      const total = Math.max(1, rect.height || window.innerHeight)
      const scrolledOut = Math.min(1, Math.max(-0.15, -rect.top / total))
      targetScrollY = scrolledOut
      ensureTicking()
    }

    const tick = (now: number) => {
      rafId = null
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      const alpha = 1 - Math.exp(-dt * 10)

      curScrollY += (targetScrollY - curScrollY) * alpha
      curPtrX += (targetPtrX - curPtrX) * alpha
      curPtrY += (targetPtrY - curPtrY) * alpha

      applyVars()

      const delta =
        Math.abs(targetScrollY - curScrollY) +
        Math.abs(targetPtrX - curPtrX) +
        Math.abs(targetPtrY - curPtrY)
      if (delta > 0.0008 && inView) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const ensureTicking = () => {
      if (rafId === null && inView) {
        lastTime = performance.now()
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const finePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches

    if (finePointer) {
      onPointerMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect()
        if (rect.width <= 0 || rect.height <= 0) return
        const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
        const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2
        targetPtrX = Math.min(1, Math.max(-1, nx))
        targetPtrY = Math.min(1, Math.max(-1, ny))
        ensureTicking()
      }
      onPointerLeave = () => {
        targetPtrX = 0
        targetPtrY = 0
        ensureTicking()
      }
      el.addEventListener('pointermove', onPointerMove, { passive: true })
      el.addEventListener('pointerleave', onPointerLeave, { passive: true })
    }

    if (!reduced) {
      onScroll = updateScrollTarget
      window.addEventListener('scroll', updateScrollTarget, { passive: true })
    }

    if (typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting)
          el.classList.toggle('is-hero-paused', !inView)
          if (inView) updateScrollTarget()
        },
        { threshold: 0 },
      )
      observer.observe(el)
    }

    applyVars()
    updateScrollTarget()
  })

  onUnmounted(() => {
    const el = resolveElement(stageRef.value)
    if (onScroll) window.removeEventListener('scroll', onScroll)
    if (el && onPointerMove) el.removeEventListener('pointermove', onPointerMove)
    if (el && onPointerLeave) el.removeEventListener('pointerleave', onPointerLeave)
    observer?.disconnect()
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
  })
}

/** Smoothly scrubs `--media-parallax-y` within [-maxOffsetPx, +maxOffsetPx] while container is in viewport. */
export function useParallaxMedia(containerRef: Ref<HTMLElement | null>, maxOffsetPx = 16) {
  let rafId: number | null = null
  let observer: IntersectionObserver | null = null
  let onScroll: (() => void) | null = null
  let stopWatch: (() => void) | null = null
  let boundEl: HTMLElement | null = null

  const teardown = () => {
    if (onScroll) {
      window.removeEventListener('scroll', onScroll)
      onScroll = null
    }
    observer?.disconnect()
    observer = null
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
    boundEl = null
  }

  const attach = (el: HTMLElement | null) => {
    if (el === boundEl) return
    teardown()
    if (!el) return
    boundEl = el

    if (prefersReducedMotion()) {
      el.style.setProperty('--media-parallax-y', '0px')
      return
    }

    let inView = false
    let targetPx = 0
    let currentPx = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      rafId = null
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      const alpha = 1 - Math.exp(-dt * 11)
      currentPx += (targetPx - currentPx) * alpha
      el.style.setProperty('--media-parallax-y', `${currentPx.toFixed(2)}px`)
      if (Math.abs(targetPx - currentPx) > 0.08 && inView) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const ensureTicking = () => {
      if (rafId === null && inView) {
        lastTime = performance.now()
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const computeTarget = () => {
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 800
      const center = rect.top + rect.height / 2
      const norm = (center / vh - 0.5) * 2
      targetPx = Math.min(maxOffsetPx, Math.max(-maxOffsetPx, norm * maxOffsetPx))
      ensureTicking()
    }

    onScroll = computeTarget
    window.addEventListener('scroll', computeTarget, { passive: true })

    if (typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting)
          if (inView) computeTarget()
        },
        { rootMargin: '60px 0px', threshold: 0 },
      )
      observer.observe(el)
    } else {
      inView = true
      computeTarget()
    }
  }

  onMounted(() => {
    attach(resolveElement(containerRef.value))
    stopWatch = watch(
      containerRef,
      (nextVal) => {
        attach(resolveElement(nextVal))
      },
      { flush: 'post' },
    )
  })

  onUnmounted(() => {
    stopWatch?.()
    stopWatch = null
    teardown()
  })
}

/** Arms below-the-fold `[data-reveal]` children inside `rootRef` and reveals them once via IntersectionObserver. */
export function useScrollReveal(rootRef: Ref<HTMLElement | null>) {
  let observer: IntersectionObserver | null = null

  onMounted(() => {
    const root = resolveElement(rootRef.value)
    if (!root) return

    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (targets.length === 0) return

    if (prefersReducedMotion() || typeof IntersectionObserver !== 'function') {
      targets.forEach((node) => {
        node.classList.add('is-revealed')
      })
      return
    }

    const vh = window.innerHeight || 800
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement
            el.classList.add('is-revealed')
            observer?.unobserve(el)
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )

    for (const node of targets) {
      const rect = node.getBoundingClientRect()
      if (rect.top < vh * 0.94) {
        node.classList.add('is-revealed')
      } else {
        node.classList.add('reveal-armed')
        observer.observe(node)
      }
    }
  })

  onUnmounted(() => {
    observer?.disconnect()
    observer = null
  })
}
