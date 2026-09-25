<script setup>
import { computed } from 'vue'
import { slugifyTag, useTags } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()
const tags = useTags()

const tagsPath = computed(() =>
  (themeLocale.value.blog?.tagsPath ?? '/blog/tags/').replace(/\/$/u, ''),
)
</script>

<template>
  <div class="github-blog">
    <header class="github-blog-header">
      <h1 class="github-blog-title">
        {{ themeLocale.blog?.allTags ?? 'All tags' }}
      </h1>
    </header>

    <div class="github-tag-cloud">
      <RouterLink
        v-for="tag in tags"
        :key="tag.name"
        class="github-tag github-tag-large"
        :to="`${tagsPath}/${slugifyTag(tag.name)}/`"
      >
        {{ tag.name }}
        <span class="github-tag-count">{{ tag.count }}</span>
      </RouterLink>
    </div>
  </div>
</template>
