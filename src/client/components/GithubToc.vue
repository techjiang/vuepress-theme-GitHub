<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useEventListener } from '@vueuse/core'
import { useRoutePath } from 'vuepress/client'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const props = defineProps({
  headers: {
    type: Array,
    default: () => [],
  },
})

const themeLocale = useThemeLocaleData()
const routePath = useRoutePath()
const headers = computed(() => props.headers)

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

onMounted(() => {
  useEventListener(window, 'scroll', syncActive, { passive: true })
  useEventListener(window, 'resize', syncActive, { passive: true })
  syncActive()
})

// Headers arrive asynchronously, so re-run once they are in the DOM.
// `flush: 'post'` guarantees the new headings have been rendered by then.
watch([() => props.headers, routePath], syncActive, { flush: 'post' })

</script>

<template>
  <nav
    v-if="headers.length"
    class="github-toc"
    aria-label="Table of contents"
  >
    <p class="github-toc-title">
      {{ themeLocale.tocTitle ?? 'On this page' }}
    </p>
    <ul class="github-toc-list">
      <li
        v-for="header in headers"
        :key="header.slug"
        class="github-toc-item"
        :class="[`level-${header.level}`, { active: activeId === header.slug }]"
      >
        <a
          class="github-toc-link"
          :href="`#${header.slug}`"
        >
          <span v-html="header.title" />
        </a>
      </li>
    </ul>
  </nav>
</template>
