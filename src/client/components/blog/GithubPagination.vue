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

/**
 * Page numbers to render, with an ellipsis for the gaps.
 *
 * Clamped on the way in: a hand written `page:` in the frontmatter can be out of
 * range, and a `v-for` over `[1..-3]` renders nothing at all — a silently empty
 * pager is worse than a clamped one.
 */
const pages = computed(() => {
  const current = Math.min(Math.max(props.current, 1), Math.max(props.total, 1))
  const range = []

  for (let page = 1; page <= props.total; page += 1) {
    if (page === 1 || page === props.total || Math.abs(page - current) <= 1) {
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
    :aria-label="themeLocale.paginationLabel ?? 'Pagination'"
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
        <span
          v-if="page === '…'"
          class="github-pagination-gap"
          aria-hidden="true"
        >{{ page }}</span>
        <RouterLink
          v-else
          class="github-pagination-page"
          :class="{ active: page === current }"
          :aria-current="page === current ? 'page' : undefined"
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
