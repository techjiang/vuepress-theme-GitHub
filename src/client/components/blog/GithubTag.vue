<script setup>
import { computed } from 'vue'
import { slugifyTag, useBlogPaths } from '../../composables/useBlog.js'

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

const paths = useBlogPaths()

const to = computed(() => `${paths.value.tagsPath.replace(/\/$/u, '')}/${slugifyTag(props.tag)}/`)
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
