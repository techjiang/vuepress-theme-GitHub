<script setup>
import { useRoute } from 'vuepress/client'
import { computed } from 'vue'
import GithubListItemLayout from './GithubListItemLayout.vue'
import { slugifyTag, useTagPosts, useTags } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const route = useRoute()
const themeLocale = useThemeLocaleData()
const tags = useTags()

const currentTag = computed(() => {
  const parts = route.path.replace(/\/$/u, '').split('/')
  const slug = parts[parts.length - 1] ?? ''
  return (
    tags.value.find(({ name }) => slugifyTag(name) === slug)?.name ??
    decodeURIComponent(slug.replace(/-/gu, ' '))
  )
})

const posts = useTagPosts(currentTag)
</script>

<template>
  <div class="github-blog">
    <header class="github-blog-header">
      <p class="github-blog-kicker">
        {{ themeLocale.blog?.taggedWith ?? 'Tagged with' }}
      </p>
      <h1 class="github-blog-title">
        {{ currentTag }}
      </h1>
      <RouterLink
        class="github-blog-back"
        :to="themeLocale.blog?.tagsPath ?? '/blog/tags/'"
      >
        ← {{ themeLocale.blog?.allTags ?? 'All tags' }}
      </RouterLink>
    </header>

    <GithubListItemLayout :items="posts" />
  </div>
</template>
