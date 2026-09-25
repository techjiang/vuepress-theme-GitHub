<script setup>
import GithubSidebarItems from './GithubSidebarItems.vue'

defineProps({
  items: {
    type: Array,
    required: true,
  },
})
</script>

<template>
  <aside
    id="github-sidebar"
    class="github-sidebar"
  >
    <nav
      class="github-sidebar-nav"
      aria-label="Sidebar navigation"
    >
      <GithubSidebarItems :items="items" />
    </nav>
  </aside>
</template>
