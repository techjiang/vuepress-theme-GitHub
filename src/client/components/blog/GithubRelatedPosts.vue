<script setup>
import { computed } from 'vue'
import GithubListItemLayout from './GithubListItemLayout.vue'
import { useRelatedPosts } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

/**
 * "Related posts" block at the end of an article.
 *
 * Renders nothing when the current page is not a post, when the article carries
 * no tags (there is nothing to match on), or when the site turned the block off
 * — an absent section is the right outcome for all three, rather than an empty
 * heading with no list under it.
 */
defineProps({
  limit: {
    type: Number,
    default: 0,
  },
})

const themeLocale = useThemeLocaleData()
const related = useRelatedPosts()
const title = computed(() => themeLocale.value.relatedPosts?.title ?? 'Related posts')
</script>

<template>
  <section
    v-if="related.length"
    class="github-related-posts"
  >
    <h2 class="github-related-title">
      {{ title }}
    </h2>
    <GithubListItemLayout :items="related" />
  </section>
</template>
