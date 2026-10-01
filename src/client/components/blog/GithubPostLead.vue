<script setup>
import { computed } from 'vue'
import { usePageLang, useSiteData, withBase } from 'vuepress/client'
import GithubTag from './GithubTag.vue'
import { formatPostDate, useCurrentPost } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

/**
 * Lead block above an article's body.
 *
 * A post opened from a listing shows a title and then prose: the excerpt the
 * card showed is gone, and the reader has no way to tell whether this is the
 * article they wanted without reading into it. The block brings that summary
 * back, together with the metadata the listing also showed, so the two views
 * agree about the same post.
 *
 * It renders nothing on a page that is not a post, which is what keeps it out
 * of every documentation page without a special case.
 */
const props = defineProps({
  // Frontmatter `lead: false` removes the block for one article.
  enabled: {
    type: Boolean,
    default: true,
  },
})

const post = useCurrentPost()
const themeLocale = useThemeLocaleData()
const site = useSiteData()
const pageLang = usePageLang()

const labels = computed(() => themeLocale.value.blog?.lead ?? {})

const excerpt = computed(() => String(post.value?.excerpt ?? '').trim())

const date = computed(() =>
  formatPostDate(post.value?.date, post.value?.lang || pageLang.value || site.value?.lang),
)

/**
 * The metadata line, from the same build time numbers the card uses.
 *
 * `:minutes` / `:words` are replaced here rather than by reusing the card's two
 * separate strings: the lead shows them as one line, and a site that only wants
 * one of them can drop the placeholder it does not want.
 */
const meta = computed(() => {
  const template = labels.value.meta ?? ':minutes min read · :words words'
  const minutes = Number(post.value?.readingTime) || 0
  const words = Number(post.value?.words) || 0

  return template
    .replace(':minutes', String(minutes))
    .replace(':words', String(words))
    .trim()
})

/** A cover is shown only when the article itself defined one. */
const cover = computed(() => {
  const value = String(post.value?.cover ?? '').trim()
  if (!value) return ''
  return /^[a-z][a-z0-9+.-]*:/iu.test(value) || value.startsWith('//') ? value : withBase(value)
})

const show = computed(() => props.enabled && Boolean(post.value))
</script>

<template>
  <aside
    v-if="show"
    class="github-post-lead"
    :aria-label="labels.label ?? 'Summary'"
  >
    <div
      v-if="cover"
      class="github-post-lead-cover"
    >
      <img
        :src="cover"
        alt=""
        loading="eager"
        decoding="async"
      />
    </div>

    <p
      v-if="excerpt"
      class="github-post-lead-excerpt"
    >
      {{ excerpt }}
    </p>

    <p
      v-if="date || meta"
      class="github-post-lead-meta"
    >
      <time
        v-if="date"
        :datetime="post.date ? new Date(post.date).toISOString() : undefined"
      >{{ date }}</time>
      <span
        v-if="date && meta"
        class="github-post-lead-separator"
        aria-hidden="true"
      >·</span>
      <span v-if="meta">{{ meta }}</span>
    </p>

    <div
      v-if="post.tags.length"
      class="github-post-lead-tags"
    >
      <GithubTag
        v-for="tag in post.tags"
        :key="tag"
        :tag="tag"
      />
    </div>
  </aside>
</template>
