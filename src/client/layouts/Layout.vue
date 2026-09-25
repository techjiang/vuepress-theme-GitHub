<script setup>
import { usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import GithubBackToTop from '../components/GithubBackToTop.vue'
import GithubFooter from '../components/GithubFooter.vue'
import GithubNavbar from '../components/GithubNavbar.vue'
import GithubPage from '../components/GithubPage.vue'
import GithubSidebar from '../components/GithubSidebar.vue'
import GithubToc from '../components/GithubToc.vue'
import GithubArchivesLayout from '../components/blog/GithubArchivesLayout.vue'
import GithubPostListLayout from '../components/blog/GithubPostListLayout.vue'
import GithubTagIndexLayout from '../components/blog/GithubTagIndexLayout.vue'
import GithubTagLayout from '../components/blog/GithubTagLayout.vue'
import GithubHome from '../components/home/GithubHome.vue'
import { useHeaders } from '../composables/useHeaders.js'
import { useSidebarItems } from '../composables/useSidebarItems.js'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const BLOG_LAYOUTS = {
  blog: GithubPostListLayout,
  tag: GithubTagLayout,
  tags: GithubTagIndexLayout,
  archives: GithubArchivesLayout,
}

const frontmatter = usePageFrontmatter()
const sidebarItems = useSidebarItems()
const themeLocale = useThemeLocaleData()
const headers = useHeaders([2, 3])

// The theme owns a single registered layout, so the view is selected through
// frontmatter (`home` / `blogView`) and every page keeps the same shell.
const view = computed(() => {
  if (frontmatter.value.home === true) return 'home'
  return frontmatter.value.blogView ?? 'page'
})
const isHome = computed(() => view.value === 'home')
const blogLayout = computed(() => BLOG_LAYOUTS[view.value] ?? null)
const isPlain = computed(() => !isHome.value && !blogLayout.value)

const hasSidebar = computed(
  () => isPlain.value && frontmatter.value.sidebar !== false && sidebarItems.value.length > 0,
)

const hasToc = computed(
  () => isPlain.value && frontmatter.value.toc !== false && headers.value.length > 0,
)
</script>

<template>
  <div
    class="github-theme"
    :class="{
      'has-sidebar': hasSidebar,
      'has-toc': hasToc,
      'is-home': isHome,
      'is-blog': !!blogLayout,
      [`view-${view}`]: true,
    }"
  >
    <GithubNavbar />

    <GithubHome v-if="isHome" />

    <div
      v-else
      class="github-theme-container"
    >
      <GithubSidebar
        v-if="hasSidebar"
        :items="sidebarItems"
      />

      <main class="github-theme-main">
        <component
          :is="blogLayout"
          v-if="blogLayout"
        />
        <GithubPage v-else />
      </main>

      <GithubToc
        v-if="hasToc"
        :headers="headers"
      />
    </div>

    <GithubFooter />
    <GithubBackToTop v-if="themeLocale.backToTop !== false" />
  </div>
</template>
