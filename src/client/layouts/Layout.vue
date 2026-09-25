<script setup>
import { usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import GithubNavbar from '../components/GithubNavbar.vue'
import GithubSidebar from '../components/GithubSidebar.vue'
import GithubPage from '../components/GithubPage.vue'
import { useSidebarItems } from '../composables/index.js'

const frontmatter = usePageFrontmatter()
const sidebarItems = useSidebarItems()

const isHome = computed(() => frontmatter.value.home === true)
const hasSidebar = computed(() => !isHome.value && sidebarItems.value.length > 0)
</script>

<template>
  <div class="github-theme" :class="{ 'has-sidebar': hasSidebar }">
    <GithubNavbar />

    <div class="github-theme-container">
      <GithubSidebar v-if="hasSidebar" :items="sidebarItems" />

      <main class="github-theme-main">
        <GithubPage />
      </main>
    </div>
  </div>
</template>
