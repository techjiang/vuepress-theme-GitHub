<script setup>
import { computed } from 'vue'
import { useTagPath } from '../../composables/useBlog.js'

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

const tagPath = useTagPath()

const to = computed(() => tagPath(props.tag))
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
