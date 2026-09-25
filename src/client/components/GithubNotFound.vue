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
    <!-- Decorative: the heading below already says what happened, and a screen
         reader announcing "four hundred four" adds nothing. -->
    <p
      class="github-not-found-code"
      aria-hidden="true"
    >
      <span
        v-for="(part, index) in code.split('')"
        :key="index"
        class="github-not-found-digit"
        :style="{ animationDelay: `${index * 0.1}s` }"
      >{{ part }}</span>
    </p>

    <!-- The page had no heading at all: the document outline started at the
         message paragraph, which is both an accessibility and an SEO defect.
         The first `notFound` line is the title readers actually see. -->
    <h1 class="github-not-found-message">
      {{ lines[0] }}
    </h1>
    <p
      v-if="lines[1]"
      class="github-not-found-detail"
    >
      {{ lines[1] }}
    </p>
  </div>
</template>
