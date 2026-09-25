import { useEventListener } from '@vueuse/core'
import { onMounted, ref } from 'vue'

/** Distance after which the button is worth showing. */
const THRESHOLD = 320

/**
 * Scroll position driving the back-to-top button.
 *
 * Nothing here may touch `window` while the layout renders on the server, so
 * the position is a plain ref that only the client keeps up to date, and the
 * listener is registered in `onMounted` — `@vueuse` would otherwise resolve
 * `window` during setup and break SSR.
 */
export const useBackToTop = () => {
  const isVisible = ref(false)

  onMounted(() => {
    const sync = () => {
      isVisible.value = window.scrollY > THRESHOLD
    }

    useEventListener(window, 'scroll', sync, { passive: true })
    // A reload keeps the previous scroll position, so the button has to start
    // in the right state instead of waiting for the first scroll.
    sync()
  })

  const scrollToTop = () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return { isVisible, scrollToTop }
}
