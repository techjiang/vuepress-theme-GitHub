<script setup>
import { useEventListener, useToggle } from '@vueuse/core'
import { onMounted, ref, watch } from 'vue'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()

// Nothing below may touch `window` while the layout renders on the server, so
// the scroll position is a plain ref that only the client keeps up to date.
const y = ref(0)

const [isVisible, setVisible] = useToggle(false)

watch(y, (value) => setVisible(value > 320))

// Registered inside `onMounted` so nothing touches `window` during SSR, and
// disposed with the component instead of leaking on every route change.
onMounted(() => {
  useEventListener(window, 'scroll', () => { y.value = window.scrollY }, { passive: true })
  y.value = window.scrollY
})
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

<script>
export default {
  methods: {
    scrollToTop() {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
  },
}
</script>
