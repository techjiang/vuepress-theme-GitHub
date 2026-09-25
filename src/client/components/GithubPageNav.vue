<script setup>
import { RouteLink } from 'vuepress/client'
import { computed } from 'vue'

const props = defineProps({
  items: {
    type: Array,
    required: true,
  },
  currentPath: {
    type: String,
    required: true,
  },
})

/**
 * Flatten the sidebar tree into reading order, so prev/next follow the document
 * sequence rather than the nesting.
 */
const flatten = (items, result = []) => {
  for (const item of items) {
    if (item.link) result.push({ text: item.text, link: item.link })
    if (item.children) flatten(item.children, result)
  }
  return result
}

const flatItems = computed(() => flatten(props.items))

const currentIndex = computed(() =>
  flatItems.value.findIndex((item) => item.link === props.currentPath),
)

const prev = computed(() => (currentIndex.value > 0 ? flatItems.value[currentIndex.value - 1] : null))

const next = computed(() => {
  if (currentIndex.value === -1) return null
  return flatItems.value[currentIndex.value + 1] ?? null
})
</script>

<template>
  <nav v-if="prev || next" class="github-page-nav" aria-label="Page navigation">
    <RouteLink v-if="prev" class="github-page-nav-link is-prev" :to="prev.link">
      <span class="github-page-nav-label">Previous</span>
      <span class="github-page-nav-text">{{ prev.text }}</span>
    </RouteLink>
    <span v-else />

    <RouteLink v-if="next" class="github-page-nav-link is-next" :to="next.link">
      <span class="github-page-nav-label">Next</span>
      <span class="github-page-nav-text">{{ next.text }}</span>
    </RouteLink>
  </nav>
</template>
