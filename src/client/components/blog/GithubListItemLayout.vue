<script setup>
import GithubPostItem from './GithubPostItem.vue'

defineProps({
  items: {
    type: Array,
    required: true,
  },
})
</script>

<template>
  <ul class="github-post-list compact-list">
    <GithubPostItem
      v-for="item in items"
      :key="item.path"
      :post="item"
      :show-tags="false"
      compact
    />
  </ul>
</template>
