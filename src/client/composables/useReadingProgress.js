import { onMounted, onUnmounted, ref } from 'vue'
import { useRoutePath } from 'vuepress/client'

/**
 * Reading progress through the current document, in `0`–`1`.
 *
 * The value is written to a CSS custom property on the element instead of going
 * through the reactive renderer: a scroll driven ref would re-render the bar's
 * whole parent chain on every frame, and the bar itself only needs one style.
 * That is the whole reason this is not a plain `computed`.
 *
 * Measuring happens inside a `requestAnimationFrame` callback so a fast scroll
 * cannot queue up more layout reads than the browser can paint.
 */
export const useReadingProgress = (target) => {
  const progress = ref(0)
  let frame = 0

  const measure = () => {
    frame = 0
    if (typeof document === 'undefined') return

    const element = target?.value
    const root = document.documentElement
    const scrollable = root.scrollHeight - window.innerHeight
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0

    progress.value = ratio
    element?.style.setProperty('--github-progress', ratio.toFixed(4))
  }

  const schedule = () => {
    if (frame || typeof window === 'undefined') return
    frame = requestAnimationFrame(measure)
  }

  const reset = () => {
    progress.value = 0
    target?.value?.style.setProperty('--github-progress', '0')
    schedule()
  }

  onMounted(() => {
    // Resize too: a shorter viewport changes what "the whole document" means,
    // and the bar would otherwise sit at a stale fraction.
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    measure()
  })

  onUnmounted(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    if (frame) cancelAnimationFrame(frame)
  })

  // A new page starts at the top, so the bar is reset rather than waiting for a
  // scroll event that may never come.
  const routePath = useRoutePath()

  return { progress, schedule, reset, routePath }
}
