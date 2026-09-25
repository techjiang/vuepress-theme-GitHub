<script setup>
import { computed } from 'vue'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const props = defineProps({
  current: {
    type: Number,
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
  link: {
    type: Function,
    required: true,
  },
})

const themeLocale = useThemeLocaleData()

const pages = computed(() => {
  const range = []
  for (let page = 1; page <= props.total; page += 1) {
    if (page === 1 || page === props.total || Math.abs(page - props.current) <= 1) {
      range.push(page)
    } else if (range[range.length - 1] !== '…') {
      range.push('…')
    }
  }
  return range
})
</script>

<template>
  <nav
    class="github-pagination"
    aria-label="Pagination"
  >
    <RouterLink
      v-if="current > 1"
      class="github-pagination-link prev"
      :to="link(current - 1)"
    >
      {{ themeLocale.blog?.prevPage ?? 'Newer posts' }}
    </RouterLink>
    <span v-else />

    <ul class="github-pagination-pages">
      <li
        v-for="(page, index) in pages"
        :key="`${page}-${index}`"
      >
        <span v-if="page === '…'">{{ page }}</span>
        <RouterLink
          v-else
          class="github-pagination-page"
          :class="{ active: page === current }"
          :to="link(page)"
        >
          {{ page }}
        </RouterLink>
      </li>
    </ul>

    <RouterLink
      v-if="current < total"
      class="github-pagination-link next"
      :to="link(current + 1)"
    >
      {{ themeLocale.blog?.nextPage ?? 'Older posts' }}
    </RouterLink>
    <span v-else />
  </nav>
</template>
