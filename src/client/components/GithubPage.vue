<script setup>
import { usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import GithubPageMeta from './GithubPageMeta.vue'
import GithubPageNav from './GithubPageNav.vue'

const frontmatter = usePageFrontmatter()

const showMeta = computed(() => !frontmatter.value.home && frontmatter.value.meta !== false)
const showNav = computed(() => !frontmatter.value.home && frontmatter.value.pageNav !== false)
</script>

<template>
  <div class="github-page">
    <div
      class="github-markdown-body"
      vp-content
    >
      <Content />
    </div>

    <GithubPageNav v-if="showNav" />
    <GithubPageMeta v-if="showMeta" />
  </div>
</template>
