<script setup>
import { useEventListener } from '@vueuse/core'
import { computed, onMounted, ref, watch } from 'vue'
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

  // Anything within this band below the (sticky) navbar counts as "current", so
  // a heading the reader has just scrolled to wins over the one above it.
  const threshold = window.scrollY + navbarOffset() + 8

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

const navbarOffset = () => {
  if (typeof document === 'undefined') return 0
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--github-navbar-height')
    .trim()
  return Number.parseFloat(value) || 0
}

// Scroll events only move the highlight while the pointer is off the table.
// Pausing on hover is what lets the reader click a deep entry without the
// highlight jumping away as the page scrolls underneath.
const isHovered = ref(false)

const onScroll = () => {
  if (isHovered.value) return
  syncActive()
}

onMounted(() => {
  useEventListener(window, 'scroll', onScroll, { passive: true })
  useEventListener(window, 'resize', syncActive, { passive: true })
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
