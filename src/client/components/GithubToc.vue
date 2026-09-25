<script setup>
import { useEventListener } from '@vueuse/core'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { usePageFrontmatter, useRoutePath } from 'vuepress/client'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'
import { buildHeaderTree } from '../utils/buildHeaderTree.js'
import { numberHeaders } from '../utils/numberHeaders.js'

const props = defineProps({
  headers: {
    type: Array,
    default: () => [],
  },
})

const themeLocale = useThemeLocaleData()
const frontmatter = usePageFrontmatter()
const routePath = useRoutePath()
const headers = computed(() => props.headers)

// The numbers are derived rather than injected into the document: the headings
// keep their own anchor text, and the table stays a pure projection of them.
const numbered = computed(() =>
  themeLocale.value.numbered === false || frontmatter.value.numbered === false
    ? headers.value
    : numberHeaders(headers.value),
)

const tree = computed(() => buildHeaderTree(numbered.value))

/** Ids of the headings that contain the one currently in view. */
const activeTrail = computed(() => {
  const trail = []
  const walk = (items) => {
    for (const item of items) {
      if (item.slug === activeId.value) return true
      if (walk(item.children)) {
        trail.push(item.slug)
        return true
      }
    }
    return false
  }
  walk(tree.value)
  return trail
})

// Ids of every heading that has to stay visible because a deeper one is active.
const expanded = computed(() => new Set(activeTrail.value))

// `activeId` starts empty: the server cannot know the scroll position, so
// picking a heading while rendering would highlight a different entry after
// hydration. `syncActive` fills it in on mount.
const activeId = ref('')

/**
 * Which heading the reader is currently under.
 *
 * Computed from the scroll position instead of an `IntersectionObserver`: the
 * observer only reports the headings it can see, so with the last heading in
 * view and everything above it already scrolled past, the entry it reports is
 * not the one the reader is under. Comparing offsets is deterministic and does
 * not depend on how much of the page fits on screen.
 */
const syncActive = () => {
  if (typeof document === 'undefined') return

  const elements = headers.value
    .map(({ slug }) => ({ slug, element: document.getElementById(slug) }))
    .filter(({ element }) => element)

  if (!elements.length) return

  // Anything above this line counts as "current", so a heading the reader has
  // just scrolled to wins over the one above it.
  //
  // The line has to match where an anchor actually lands, or clicking an entry
  // highlights the one above it: the browser scrolls until the heading is
  // `scroll-margin-top` below the top of the viewport, so the spy has to use
  // the very same value. It used to use `--github-navbar-height + 8` while the
  // headings carry `--github-navbar-height + 12`, and the 4px difference was
  // enough for the target to miss its own threshold — the highlight sat one
  // entry behind, for every entry.
  //
  // `scroll-margin-top` is read from a real heading instead of being recomputed,
  // so the two cannot drift again, and the tolerance below absorbs sub-pixel
  // rounding in the browser's own scroll maths.
  const threshold = window.scrollY + headingOffset() + 2

  let current = elements[0].slug
  for (const { slug, element } of elements) {
    if (element.getBoundingClientRect().top + window.scrollY <= threshold) current = slug
    else break
  }

  // At the very bottom the last heading may never cross the threshold — pin it,
  // otherwise the table would highlight a section the reader has scrolled past.
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    current = elements[elements.length - 1].slug
  }

  activeId.value = current
}

/**
 * How far below the top of the viewport an anchored heading comes to rest.
 *
 * Read from a rendered heading, so it is the browser's own `scroll-margin-top`
 * (see `markdown.scss`) rather than a second copy of the same arithmetic — a
 * copy is exactly what let the highlight fall one entry behind.
 */
const headingOffset = () => {
  if (typeof document === 'undefined') return 0

  const sample = document.querySelector(
    '[vp-content] :is(h1, h2, h3, h4, h5, h6), .github-markdown-body :is(h1, h2, h3, h4, h5, h6)',
  )
  if (!sample) return 0

  const margin = Number.parseFloat(getComputedStyle(sample).scrollMarginTop)
  if (Number.isFinite(margin)) return margin

  // No `scroll-margin-top` (a site that overrides the stylesheet): fall back to
  // the navbar height, which is the offset the anchor is aiming for.
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--github-navbar-height')
    .trim()
  return Number.parseFloat(value) || 0
}

// Scroll events only move the highlight while the pointer is off the table.
// Pausing on hover is what lets the reader click a deep entry without the
// highlight jumping away as the page scrolls underneath.
const isHovered = ref(false)

/**
 * Coalesce scroll handling into one measurement per frame.
 *
 * `syncActive` is O(headings) and reads `getBoundingClientRect` for each of
 * them, so running it on every scroll event made a long document measure the
 * same layout several times per frame — the classic "scroll feels heavy on a
 * big page" bug. Resize is coalesced too because it lands in bursts.
 */
let frame = 0
const scheduleSync = () => {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    syncActive()
  })
}

const onScroll = () => {
  if (isHovered.value) return
  scheduleSync()
}

onMounted(() => {
  useEventListener(window, 'scroll', onScroll, { passive: true })
  useEventListener(window, 'resize', scheduleSync, { passive: true })
  syncActive()
})

// Headers arrive asynchronously, so re-run once they are in the DOM.
// `flush: 'post'` guarantees the new headings have been rendered by then.
watch([() => props.headers, routePath], syncActive, { flush: 'post' })

/** Scroll the active entry into the rail so it is never highlighted off screen. */
const rail = ref(null)
const keepActiveVisible = () =>
  requestAnimationFrame(() => {
    const link = rail.value?.querySelector('.github-toc-item.active')

    if (!link) return
    const box = rail.value.getBoundingClientRect()
    const item = link.getBoundingClientRect()

    if (item.top >= box.top && item.bottom <= box.bottom) return
    rail.value.scrollTop += item.top - box.top - box.height / 2 + item.height / 2
  })

watch(activeId, keepActiveVisible, { flush: 'post' })

onUnmounted(() => cancelAnimationFrame(frame))
</script>

<template>
  <nav
    v-if="headers.length"
    class="github-toc"
    :aria-label="themeLocale.tocTitle ?? 'On this page'"
  >
    <p class="github-toc-title">
      {{ themeLocale.tocTitle ?? 'On this page' }}
    </p>

    <div
      ref="rail"
      class="github-toc-scroll"
      @mouseenter="isHovered = true"
      @mouseleave="isHovered = false"
      @focusin="isHovered = true"
      @focusout="isHovered = false"
    >
      <ul class="github-toc-list">
        <GithubTocItem
          v-for="item in tree"
          :key="item.slug"
          :item="item"
          :active-id="activeId"
          :expanded="expanded"
        />
      </ul>
    </div>
  </nav>
</template>
