<script setup>
import GithubSidebarItem from './GithubSidebarItem.vue'

defineProps({
  items: {
    type: Array,
    required: true,
  },
})
</script>

<template>
  <ul class="github-sidebar-items">
    <GithubSidebarItem
      v-for="(item, index) in items"
      :key="item.text ?? item.link ?? index"
      :item="item"
    />
  </ul>
</template>
