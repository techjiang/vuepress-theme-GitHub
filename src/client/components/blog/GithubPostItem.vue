<script setup>
import { useSiteData } from 'vuepress/client'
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

const date = computed(() => formatPostDate(props.post.date, site.value?.lang))
const excerpt = computed(() =>
  props.post.excerpt ? String(props.post.excerpt).replace(/<[^>]*>/gu, '').trim() : '',
)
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
