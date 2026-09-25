<script setup>
import { useHeaders } from '@vuepress/helper/client'
import { computed } from 'vue'
import { useThemeLocaleData } from '../composables/index.js'

const themeLocale = useThemeLocaleData()

// `useHeaders` tracks the headers of the page currently rendered, so no prop
// has to be threaded down from the layout.
const headers = useHeaders()

const depth = computed(() => themeLocale.value.sidebarDepth ?? 2)

/**
 * Flatten the header tree, keeping only levels up to `sidebarDepth`.
 * `level` is 1 based, hence the `- 1`.
 */
const flatten = (items, result = []) => {
  for (const item of items) {
    if (item.level - 1 <= depth.value) {
      result.push({ title: item.title, slug: item.slug, level: item.level })
    }
    if (item.children?.length) flatten(item.children, result)
  }
  return result
}

const items = computed(() => flatten(headers.value))

const indent = (level) => `${Math.max(0, (level - 2) * 12)}px`
</script>

<template>
  <nav v-if="items.length" class="github-page-toc" aria-label="Table of contents">
    <p class="github-page-toc-title">On this page</p>
    <ul class="github-page-toc-list">
      <li
        v-for="item in items"
        :key="item.slug"
        class="github-page-toc-item"
        :style="{ paddingLeft: indent(item.level) }"
      >
        <a class="github-page-toc-link" :href="`#${item.slug}`">{{ item.title }}</a>
      </li>
    </ul>
  </nav>
</template>
