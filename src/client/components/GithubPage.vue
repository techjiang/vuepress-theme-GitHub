<script setup>
import { Content, usePageData, usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import GithubPageMeta from './GithubPageMeta.vue'
import GithubPageNav from './GithubPageNav.vue'
import GithubPageToc from './GithubPageToc.vue'
import { useSidebarItems, useThemeLocaleData } from '../composables/index.js'

const page = usePageData()
const frontmatter = usePageFrontmatter()
const themeLocale = useThemeLocaleData()
const sidebarItems = useSidebarItems()

const isHome = computed(() => frontmatter.value.home === true)

const showToc = computed(() => !isHome.value && frontmatter.value.toc !== false)

const showNav = computed(
  () => !isHome.value && themeLocale.value.sidebar !== false && sidebarItems.value.length > 0,
)
</script>

<template>
  <div class="github-page">
    <!--
      `vp-content` is what `useHeaders` (and other helpers) scan for when
      collecting the page headings, so it has to stay on the content wrapper.
    -->
    <article vp-content class="github-markdown-body" :class="{ 'is-home': isHome }">
      <Content />
      <GithubPageMeta v-if="!isHome" />
    </article>

    <GithubPageToc v-if="showToc" />

    <GithubPageNav v-if="showNav" :items="sidebarItems" :current-path="page.path" />
  </div>
</template>
