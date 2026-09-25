<script setup>
import { computed } from 'vue'
import { slugifyTag, useBlogPaths, useTags } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()
const paths = useBlogPaths()
const tags = useTags()

const tagsPath = computed(() => paths.value.tagsPath.replace(/\/$/u, ''))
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
        :to="`${tagsPath}/${slugifyTag(tag.name)}/`"
      >
        {{ tag.name }}
        <span class="github-tag-count">{{ tag.count }}</span>
      </RouterLink>
    </div>
  </div>
</template>
