import { onUnmounted, ref, watch } from 'vue'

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
  const isOpen = ref(false)
  const close = () => {
    isOpen.value = false
  }

  // The drawer covers the page, so the document behind it must not scroll.
  watch(isOpen, (open) => {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('github-drawer-open', open)
  })

  // The drawer is a modal surface: it covers the page, and the only way out was
  // a link click before this. Escape is what any reader reaches for first, and
  // without it the page behind stays frozen until something inside is clicked.
  const onKeydown = (event) => {
    if (event.key !== 'Escape' || !isOpen.value) return
    close()
  }

  if (typeof window !== 'undefined') window.addEventListener('keydown', onKeydown)

  onUnmounted(() => {
    if (typeof window !== 'undefined') window.removeEventListener('keydown', onKeydown)
    if (typeof document === 'undefined') return
    document.documentElement.classList.remove('github-drawer-open')
  })

  return { isOpen, close }
}
