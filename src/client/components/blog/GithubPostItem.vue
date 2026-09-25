<script setup>
import { usePageLang, useSiteData } from 'vuepress/client'
import { computed } from 'vue'
import GithubTag from './GithubTag.vue'
import { formatPostDate } from '../../composables/useBlog.js'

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
// The post's own language, not the language of the page listing it: a `/zh/`
// post excerpted in another locale still gets `zh` formatting.
const pageLang = usePageLang()

const date = computed(() => formatPostDate(props.post.date, props.post.lang || pageLang.value || site.value?.lang))
// The Node side already reduced the excerpt to text.
const excerpt = computed(() => String(props.post.excerpt ?? '').trim())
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
      v-if="date"
      class="github-post-date"
    >
      {{ date }}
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
