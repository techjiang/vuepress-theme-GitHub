<script setup>
import { usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import GithubPageMeta from './GithubPageMeta.vue'
import GithubPageNav from './GithubPageNav.vue'
import GithubPostLead from './blog/GithubPostLead.vue'
import GithubRelatedPosts from './blog/GithubRelatedPosts.vue'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const frontmatter = usePageFrontmatter()
const themeLocale = useThemeLocaleData()

const showMeta = computed(() => !frontmatter.value.home && frontmatter.value.meta !== false)
// Frontmatter `lead: false` removes the summary block for one article; the
// component itself renders nothing on a page that is not a post, so
// documentation pages are unaffected without being listed here.
const showLead = computed(() => !frontmatter.value.home && frontmatter.value.lead !== false)
const showNav = computed(() => !frontmatter.value.home && frontmatter.value.pageNav !== false)
// `relatedPosts: false` on the theme locale turns the block off site-wide, and
// `relatedPosts: false` in the frontmatter does it for one page. The component
// also renders nothing when the page is not a post or has no tags, so most
// documentation pages are unaffected without being excluded here.
const showRelated = computed(
  () =>
    !frontmatter.value.home &&
    frontmatter.value.relatedPosts !== false &&
    themeLocale.value.relatedPosts !== false,
)
</script>

<template>
  <div class="github-page">
    <!-- Above the body: the lead is a summary *of* the article, and a summary
         placed after it is not a summary. -->
    <GithubPostLead :enabled="showLead" />

    <div
      class="github-markdown-body"
      vp-content
    >
      <Content />
    </div>

    <GithubRelatedPosts v-if="showRelated" />
    <GithubPageNav v-if="showNav" />
    <GithubPageMeta v-if="showMeta" />
  </div>
</template>
