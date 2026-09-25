<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const props = defineProps({
  headers: {
    type: Array,
    default: () => [],
  },
})

const themeLocale = useThemeLocaleData()
const headers = computed(() => props.headers)

const activeId = ref('')

let observer

const observe = () => {
  observer?.disconnect()

  if (typeof IntersectionObserver === 'undefined') return

  const elements = headers.value
    .map(({ slug }) => document.getElementById(slug))
    .filter(Boolean)

  if (!elements.length) return

  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

      if (visible.length) activeId.value = visible[0].target.id
    },
    { rootMargin: '0px 0px -75% 0px', threshold: [0, 1] },
  )

  elements.forEach((element) => observer.observe(element))
}

onMounted(() => {
  activeId.value = headers.value[0]?.slug ?? ''
  observe()
})

watch(() => props.headers, () => {
  activeId.value = headers.value[0]?.slug ?? ''
  observe()
})

onUnmounted(() => observer?.disconnect())
</script>

<template>
  <nav
    v-if="headers.length"
    class="github-toc"
    aria-label="Table of contents"
  >
    <p class="github-toc-title">
      {{ themeLocale.blog?.toc ?? 'On this page' }}
    </p>
    <ul class="github-toc-list">
      <li
        v-for="header in headers"
        :key="header.slug"
        class="github-toc-item"
        :class="[`level-${header.level}`, { active: activeId === header.slug }]"
      >
        <a
          class="github-toc-link"
          :href="`#${header.slug}`"
        >
          <span v-html="header.title" />
        </a>
      </li>
    </ul>
  </nav>
</template>
