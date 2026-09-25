<script setup>
import { computed } from 'vue'
import { slugifyTag } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const props = defineProps({
  tag: {
    type: String,
    required: true,
  },
  count: {
    type: Number,
    default: undefined,
  },
})

const themeLocale = useThemeLocaleData()

const to = computed(() => {
  const base = themeLocale.value.blog?.tagsPath ?? '/blog/tags/'
  return `${base.replace(/\/$/u, '')}/${slugifyTag(props.tag)}/`
})
</script>

<template>
  <RouterLink
    class="github-tag"
    :to="to"
  >
    {{ tag }}
    <span
      v-if="count !== undefined"
      class="github-tag-count"
    >{{ count }}</span>
  </RouterLink>
</template>
