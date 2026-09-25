<script setup>
import { computed } from 'vue'
import { useRoutePath } from 'vuepress/client'
import GithubListItemLayout from './GithubListItemLayout.vue'
import { slugifyTag, useBlogPaths, useTagPosts, useTags } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()
const paths = useBlogPaths()
const tags = useTags()
const routePath = useRoutePath()

// The route segment *is* the slug, so it is read once and matched with the same
// helper the links are built with. Anything else (decoding, dashes for spaces)
// would let the heading disagree with the link that produced the page.
const currentTag = computed(() => {
  const segments = routePath.value.replace(/\/$/u, '').split('/')
  const slug = segments[segments.length - 1] ?? ''
  return tags.value.find(({ name }) => slugifyTag(name) === slug)?.name ?? slug
})

const posts = useTagPosts(currentTag)
</script>

<template>
  <div class="github-blog">
    <nav class="github-blog-breadcrumb">
      <RouterLink :to="paths.tagsPath">
        {{ themeLocale.blog?.allTags ?? 'All tags' }}
      </RouterLink>
      <span aria-hidden="true">/</span>
      <span>{{ currentTag }}</span>
    </nav>

    <GithubListItemLayout :items="posts" />
  </div>
</template>
