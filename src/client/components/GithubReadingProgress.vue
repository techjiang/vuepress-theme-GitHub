<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRoutePath } from 'vuepress/client'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'
import { useReadingProgress } from '../composables/useReadingProgress.js'

const themeLocale = useThemeLocaleData()
const routePath = useRoutePath()

const bar = ref(null)
const { schedule, reset } = useReadingProgress(bar)

// The document height is only known after navigation settles, so the bar is
// re-measured (`reset` schedules a frame) on the new route instead of carrying
// the previous page's ratio over.
watch(routePath, reset)

onMounted(schedule)
</script>

<template>
  <div
    v-if="themeLocale.progressBar !== false"
    ref="bar"
    class="github-reading-progress"
    role="presentation"
    aria-hidden="true"
  >
    <span class="github-reading-progress-value" />
  </div>
</template>
