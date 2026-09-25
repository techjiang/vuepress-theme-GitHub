<script setup>
import { computed } from 'vue'
import { useRoutePath } from 'vuepress/client'
import GithubListItemLayout from './GithubListItemLayout.vue'
import GithubPagination from './GithubPagination.vue'
import {
  useBlogLocaleData,
  useBlogPaths,
  usePagination,
  useTagPosts,
  useTagSlug,
  useTags,
} from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()
const blog = useBlogLocaleData()
const paths = useBlogPaths()
const tags = useTags()
const tagSlug = useTagSlug()
const routePath = useRoutePath()

/**
 * A tag listing is `<tagsPath>/<slug>/`, and past the first page
 * `<tagsPath>/<slug>/page/<n>/`. Only the slug segment identifies the tag, so
 * pagination must not read it off the end of the path — `/tags/release/page/2/`
 * would otherwise become a tag literally named `2`.
 */
const TAG_PAGE = /\/page\/\d+\/?$/u

const currentTag = computed(() => {
  const base = routePath.value.replace(TAG_PAGE, '/').replace(/\/$/u, '')
  const slug = decodeURIComponent(base.split('/').pop() ?? '')

  // Prefer the tag as written in the frontmatter, so the heading keeps its own
  // casing and spacing instead of the URL slug.
  return tags.value.find(({ name }) => tagSlug(name) === slug)?.name ?? slug
})

const tagPosts = useTagPosts(currentTag)

const { totalPages, currentPage, paged, pageLink } = usePagination(tagPosts, {
  path: computed(() => `${paths.value.tagsPath}${tagSlug(currentTag.value)}/`),
})
</script>

<template>
  <div class="github-blog">
    <nav
      class="github-blog-breadcrumb"
      :aria-label="themeLocale.breadcrumbLabel ?? 'Breadcrumb'"
    >
      <RouterLink :to="paths.tagsPath">
        {{ themeLocale.blog?.allTags ?? 'All tags' }}
      </RouterLink>
      <span aria-hidden="true">/</span>
      <span>{{ currentTag }}</span>
    </nav>

    <p
      v-if="!paged.length"
      class="github-blog-empty"
    >
      {{ blog.noPosts ?? 'No posts yet.' }}
    </p>
    <GithubListItemLayout
      v-else
      :items="paged"
    />

    <GithubPagination
      v-if="totalPages > 1"
      :current="currentPage"
      :total="totalPages"
      :link="pageLink"
    />
  </div>
</template>
