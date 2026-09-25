<script setup>
import { computed } from 'vue'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()

const lines = computed(
  () => themeLocale.value.notFound ?? ['There is nothing here.', 'How did we get here?'],
)

const code = '404'
</script>

<template>
  <div class="github-not-found">
    <p class="github-not-found-code">
      <span
        v-for="(part, index) in code.split('')"
        :key="index"
        class="github-not-found-digit"
        :style="{ animationDelay: `${index * 0.1}s` }"
      >{{ part }}</span>
    </p>
    <p class="github-not-found-message">
      {{ lines[0] }}
    </p>
    <p
      v-if="lines[1]"
      class="github-not-found-detail"
    >
      {{ lines[1] }}
    </p>
  </div>
</template>
