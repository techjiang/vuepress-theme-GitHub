<script setup>
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'
import { useBackToTop } from '../composables/useBackToTop.js'

const themeLocale = useThemeLocaleData()
const { isVisible, scrollToTop } = useBackToTop()
</script>

<template>
  <ClientOnly>
    <Transition name="github-fade">
      <button
        v-if="isVisible"
        class="github-back-to-top"
        type="button"
        :aria-label="themeLocale.backToTop ?? 'Back to top'"
        :title="themeLocale.backToTop ?? 'Back to top'"
        @click="scrollToTop"
      >
        <svg
          viewBox="0 0 16 16"
          width="16"
          height="16"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M3.47 7.78a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 1 1-1.06 1.06L8.53 4.81v7.44a.75.75 0 0 1-1.5 0V4.81L3.47 7.78Z"
          />
        </svg>
      </button>
    </Transition>
  </ClientOnly>
</template>
