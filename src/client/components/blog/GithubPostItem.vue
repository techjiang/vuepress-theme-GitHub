<script setup>
import { usePageLang, useSiteData } from 'vuepress/client'
import { computed } from 'vue'
import GithubTag from './GithubTag.vue'
import { formatPostDate } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const props = defineProps({
  post: {
    type: Object,
    required: true,
  },
  showTags: {
    type: Boolean,
    default: true,
  },
  compact: {
    type: Boolean,
    default: false,
  },
})

const site = useSiteData()
const themeLocale = useThemeLocaleData()
// The post's own language, not the language of the page listing it: a `/zh/`
// post excerpted in another locale still gets `zh` formatting.
const pageLang = usePageLang()

const date = computed(() => formatPostDate(props.post.date, props.post.lang || pageLang.value || site.value?.lang))
// The Node side already reduced the excerpt to text.
const excerpt = computed(() => String(props.post.excerpt ?? '').trim())

/**
 * "3 min read", localised through the `blog.readingTime` string.
 *
 * The count itself comes from the Node side: the client payload only carries
 * the aggregated post list, never the markdown body.
 */
const readingTime = computed(() => {
  const minutes = Number(props.post.readingTime) || 0
  if (!minutes) return ''

  const template = themeLocale.value.blog?.readingTime ?? ':minutes min read'
  return template.replace(':minutes', String(minutes))
})

/**
 * Word count under the reading time.
 *
 * Both numbers come from the same build time pass, so the card can never
 * disagree with the estimate next to it. The label is optional and drops out
 * silently when a locale does not set one.
 */
const words = computed(() => {
  const count = Number(props.post.words) || 0
  const template = themeLocale.value.blog?.words
  if (!count || !template) return ''
  return template.replace(':words', String(count))
})
</script>

<template>
  <li
    class="github-post-item"
    :class="{ compact }"
  >
    <RouterLink
      class="github-post-title"
      :to="post.path"
    >
      {{ post.title }}
    </RouterLink>

    <p
      v-if="date || readingTime"
      class="github-post-date"
    >
      <time
        v-if="date"
        :datetime="post.date ? new Date(post.date).toISOString() : undefined"
      >{{ date }}</time>
      <span
        v-if="date && (readingTime || words)"
        class="github-post-separator"
        aria-hidden="true"
      >·</span>
      <span v-if="readingTime || words">{{ [readingTime, words].filter(Boolean).join(' · ') }}</span>
    </p>

    <p
      v-if="excerpt"
      class="github-post-excerpt"
    >
      {{ excerpt }}
    </p>

    <div
      v-if="showTags && post.tags.length"
      class="github-post-tags"
    >
      <GithubTag
        v-for="tag in post.tags"
        :key="tag"
        :tag="tag"
      />
    </div>
  </li>
</template>
