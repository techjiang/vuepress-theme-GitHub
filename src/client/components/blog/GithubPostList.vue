<script setup>
import GithubPostItem from './GithubPostItem.vue'

defineProps({
  posts: {
    type: Array,
    required: true,
  },
})
</script>

<template>
  <ul class="github-post-list">
    <GithubPostItem
      v-for="post in posts"
      :key="post.path"
      :post="post"
    />
  </ul>
</template>
