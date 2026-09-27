<script setup>
import { usePageLang, useSiteData, withBase } from 'vuepress/client'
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

/**
 * Optional cover image, resolved against the site base.
 *
 * An absolute URL is left alone; a path goes through `withBase`, so a site
 * deployed under a sub path (`/docs/`) does not request the image from the
 * domain root. Nothing is rendered in a compact list (archives, related posts):
 * those are equal height rows, and a cover would make them ragged.
 */
const cover = computed(() => {
  if (props.compact) return ''
  const value = String(props.post.cover ?? '').trim()
  if (!value) return ''
  return /^[a-z][a-z0-9+.-]*:/iu.test(value) || value.startsWith('//')
    ? value
    : withBase(value)
})

/** Whether the post is pinned, so the card can say so instead of just sorting. */
const isSticky = computed(() => Number(props.post.sticky) > 0)

const stickyLabel = computed(() => themeLocale.value.blog?.sticky ?? 'Pinned')
</script>

<template>
  <li
    class="github-post-item"
    :class="{ compact }"
  >
    <!-- Decorative: the title below is the link. A second link to the same page
         would add a duplicate tab stop and a duplicate link per card. -->
    <div
      v-if="cover"
      class="github-post-cover"
    >
      <img
        class="github-post-cover-image"
        :src="cover"
        alt=""
        loading="lazy"
        decoding="async"
      />
    </div>

    <p
      v-if="isSticky"
      class="github-post-sticky"
    >
      <span
        class="github-post-sticky-dot"
        aria-hidden="true"
      />
      {{ stickyLabel }}
    </p>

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
