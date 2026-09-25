<script setup>
import { useThemeLocaleData } from '../composables/index.js'

const themeLocale = useThemeLocaleData()
</script>

<template>
  <div class="github-theme github-not-found">
    <div class="github-not-found-code">404</div>
    <p
      v-for="(line, index) in themeLocale.notFound"
      :key="index"
      class="github-not-found-line"
    >
      {{ line }}
    </p>
  </div>
</template>
