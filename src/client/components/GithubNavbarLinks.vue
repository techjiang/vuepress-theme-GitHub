<script setup>
import { RouteLink, useRoutePath } from 'vuepress/client'
import { computed } from 'vue'
import { useThemeLocaleData } from '../composables/index.js'

const themeLocale = useThemeLocaleData()
const routePath = useRoutePath()

const navbar = computed(() => themeLocale.value.navbar ?? [])

const isActive = (link) => {
  if (!link) return false
  // `/` should only be active on the home page, not on every route.
  return link === '/' ? routePath.value === '/' : routePath.value.startsWith(link)
}
</script>

<template>
  <nav v-if="navbar.length" class="github-navbar-links">
    <RouteLink
      v-for="(item, index) in navbar"
      :key="index"
      class="github-navbar-link"
      :class="{ active: isActive(item.link) }"
      :to="item.link"
    >
      {{ item.text }}
    </RouteLink>
  </nav>
</template>
