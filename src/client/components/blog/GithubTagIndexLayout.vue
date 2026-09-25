<script setup>
import { useTags, useTagPath } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()
const tags = useTags()
const tagPath = useTagPath()
</script>

<template>
  <div class="github-blog">
    <p
      v-if="!tags.length"
      class="github-blog-empty"
    >
      {{ themeLocale.blog?.noPosts ?? 'No posts yet.' }}
    </p>

    <div
      v-else
      class="github-tag-cloud"
    >
      <RouterLink
        v-for="tag in tags"
        :key="tag.name"
        class="github-tag github-tag-large"
        :to="tagPath(tag.name)"
      >
        {{ tag.name }}
        <span class="github-tag-count">{{ tag.count }}</span>
      </RouterLink>
    </div>
  </div>
</template>
