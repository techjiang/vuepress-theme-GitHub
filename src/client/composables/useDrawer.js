import { onUnmounted, ref, watch } from 'vue'
import { useThemeLocaleData } from './useThemeLocaleData.js'

/** Focusable elements, used to wrap Tab inside the drawer. */
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/**
 * The mobile navigation drawer.
 *
 * Below 960px the navbar links and the sidebar both hide behind one button, and
 * this is its state. Keeping the two in a single boolean is the point: separate
 * toggles can disagree, and then the drawer covers a page while the button says
 * it is closed.
 *
 * The drawer only exists on the client, so nothing here touches `document`
 * during a server render.
 */
export const useDrawer = () => {
  const themeLocale = useThemeLocaleData()
  const isOpen = ref(false)

  /** Where focus was before the drawer opened, so it can be handed back. */
  let previousFocus = null
  let drawer = null

  const close = () => {
    isOpen.value = false
  }

  // The drawer covers the page, so the document behind it must not scroll.
  watch(isOpen, (open) => {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('github-drawer-open', open)

    if (!open) {
      // Hand the caret back to the button that opened it, otherwise focus is
      // left on a detached element and the next Tab starts from the top of the
      // document.
      previousFocus?.focus?.()
      previousFocus = null
      drawer = null
      return
    }

    previousFocus = document.activeElement
    // The drawer is rendered by the watcher in the same tick (`Transition`
    // appears on the next one), so the element is looked up on the next frame.
    requestAnimationFrame(() => {
      drawer = document.getElementById('github-navbar-drawer')
      drawer?.querySelector(FOCUSABLE)?.focus()
    })
  })

  // The drawer is a modal surface: it covers the page, and the only way out was
  // a link click before this. Escape is what any reader reaches for first, and
  // without it the page behind stays frozen until something inside is clicked.
  const onKeydown = (event) => {
    if (!isOpen.value) return

    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }

    if (event.key !== 'Tab' || themeLocale.value.drawerTrapFocus === false) return

    // Focus has to stay inside the modal: tabbing past the last link would
    // otherwise move into the page hidden behind it, which the reader cannot
    // see and did not ask for.
    const target = drawer ?? document.getElementById('github-navbar-drawer')
    if (!target) return

    const focusable = [...target.querySelectorAll(FOCUSABLE)].filter(
      (element) => element.offsetParent !== null,
    )
    if (!focusable.length) return

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement

    if (event.shiftKey && (active === first || !target.contains(active))) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (active === last || !target.contains(active))) {
      event.preventDefault()
      first.focus()
    }
  }

  if (typeof window !== 'undefined') window.addEventListener('keydown', onKeydown)

  onUnmounted(() => {
    if (typeof window !== 'undefined') window.removeEventListener('keydown', onKeydown)
    if (typeof document === 'undefined') return
    document.documentElement.classList.remove('github-drawer-open')
  })

  return { isOpen, close }
}
