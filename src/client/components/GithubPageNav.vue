<script setup>
import { usePageNav } from '../composables/usePageNav.js'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const nav = usePageNav()
const themeLocale = useThemeLocaleData()
</script>

<template>
  <nav
    v-if="nav.prev || nav.next"
    class="github-page-nav"
    :aria-label="themeLocale.pageNavLabel"
  >
    <RouterLink
      v-if="nav.prev"
      class="github-page-nav-link prev"
      :to="nav.prev.link"
    >
      <span class="github-page-nav-hint">
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M7.78 12.53a.75.75 0 0 1-1.06 0L2.47 8.28a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 1.06L4.81 7h7.44a.75.75 0 0 1 0 1.5H4.81l2.97 2.97a.75.75 0 0 1 0 1.06Z"
          />
        </svg>
        {{ themeLocale.pageNavPrev }}
      </span>
      <span class="github-page-nav-title">{{ nav.prev.text }}</span>
    </RouterLink>
    <span v-else />

    <RouterLink
      v-if="nav.next"
      class="github-page-nav-link next"
      :to="nav.next.link"
    >
      <span class="github-page-nav-hint">
        {{ themeLocale.pageNavNext }}
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M8.22 3.47a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.19 8.5H3.75a.75.75 0 0 1 0-1.5h7.44L8.22 4.53a.75.75 0 0 1 0-1.06Z"
          />
        </svg>
      </span>
      <span class="github-page-nav-title">{{ nav.next.text }}</span>
    </RouterLink>
  </nav>
</template>
