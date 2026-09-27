<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

/**
 * Copy the permalink of a heading when its anchor is activated.
 *
 * Clicking the `#` next to a heading already navigates to that section. This
 * adds the half a docs reader actually wants when they are *sharing* a section:
 * the absolute URL lands on the clipboard, so it can be pasted into a chat or a
 * review thread. The hash still updates — the click is not intercepted, only
 * observed.
 *
 * Everything here is client only and additive: it decorates anchors the
 * markdown renderer already produced, so a site on a renderer that does not emit
 * `.header-anchor` simply sees no change. The listener is delegated, so a page
 * with three hundred headings registers one handler, not three hundred.
 */
const themeLocale = useThemeLocaleData()

const enabled = computed(() => themeLocale.value.headingAnchor !== false)

/**
 * Label shown on the anchor right after a copy.
 *
 * Set as an attribute rather than rendered as an element: the anchor is produced
 * by the markdown renderer and lives outside Vue's control, so adding a child
 * would be fighting the renderer on every navigation. A `data-` attribute and a
 * `::after` in the stylesheet keeps the DOM the renderer's business.
 */
const copiedLabel = computed(() => themeLocale.value.headingAnchorCopied ?? 'Link copied')

/** How long the confirmation stays on the anchor. Matches the copy button. */
const COPIED_TIMEOUT = 2000

/** The anchor currently showing the confirmation, and its timer. */
let copiedAnchor = null
let copiedTimer = null

/** Drop the confirmation from whichever anchor is showing it. */
const clearCopied = () => {
  clearTimeout(copiedTimer)
  copiedTimer = null
  if (copiedAnchor) delete copiedAnchor.dataset.githubCopied
  copiedAnchor = null
}

/** Lives on `document`, because the anchors are injected by the renderer. */
const copyPermalink = (anchor) => {
  // The absolute URL of the section, not the bare hash: a pasted `#heading`
  // arrives at whoever reads it pointing at *their* page.
  const url = `${window.location.origin}${window.location.pathname}${window.location.search}${anchor.hash}`

  // A denied clipboard permission (or a non secure context without the API) is
  // not worth an error: the hash still updates, so the reader can copy the
  // address bar by hand. A rejection is swallowed for the same reason.
  Promise.resolve(navigator.clipboard?.writeText(url)).catch(() => {})

  // A small confirmation on the anchor itself, so the reader knows the click did
  // something beyond scrolling. One at a time and on a timer: copying a second
  // heading must not leave the first claiming it too, and the timer is what
  // takes it away.
  clearCopied()
  anchor.dataset.githubCopied = copiedLabel.value
  copiedAnchor = anchor
  copiedTimer = setTimeout(clearCopied, COPIED_TIMEOUT)
}

const onClick = (event) => {
  if (!enabled.value) return
  if (typeof document === 'undefined') return

  const anchor = event.target.closest?.('.header-anchor')
  if (!anchor || !anchor.hash) return

  copyPermalink(anchor)
}

onMounted(() => {
  window.addEventListener('click', onClick)
})

onUnmounted(() => {
  window.removeEventListener('click', onClick)
  clearCopied()
})
</script>

<template>
  <span
    v-if="false"
    class="github-heading-anchor"
  />
</template>
