<script setup>
import { usePageFrontmatter } from 'vuepress/client'
import { computed, ref } from 'vue'
import GithubPagination from './GithubPagination.vue'
import GithubPostFilter from './GithubPostFilter.vue'
import GithubPostList from './GithubPostList.vue'
import { useBlogLocaleData, useBlogPaths, usePagination, usePosts } from '../../composables/useBlog.js'

const frontmatter = usePageFrontmatter()
const blog = useBlogLocaleData()
const paths = useBlogPaths()
const posts = usePosts()

const intro = computed(() => frontmatter.value.intro ?? blog.value.intro ?? '')

/**
 * Filtering happens *before* pagination, and paging is disabled while a filter
 * is on.
 *
 * Filtering after paginating would search only the current page, so a match on
 * page 3 would be invisible from page 1 — the classic broken filter. Counting
 * pages from the unfiltered list while rendering a filtered one is just as bad:
 * the pager would then offer pages that the filter makes empty.
 */
const filtered = ref(posts.value)
const filtering = ref(false)

const hasFilter = computed(() => filtering.value)
const listed = computed(() => (hasFilter.value ? filtered.value : posts.value))

// Pagination lives in the composable so the index and the tag listings cannot
// disagree about the page size or the numbering of a route. A filtered list is
// shown whole, because the filter is a *narrowing of the current page*, not a
// new navigation: jumping through pages while searching is not what a reader
// means by typing in the box.
const { totalPages, currentPage, paged, pageLink } = usePagination(listed, {
  path: computed(() => paths.value.postsPath),
})

const shown = computed(() => (hasFilter.value ? listed.value : paged.value))
</script>

<template>
  <div class="github-blog">
    <p
      v-if="intro"
      class="github-blog-intro"
    >
      {{ intro }}
    </p>

    <ClientOnly>
      <GithubPostFilter
        :posts="posts"
        @update:filtered="filtered = $event"
        @update:active="filtering = $event"
      />
    </ClientOnly>

    <GithubPostList
      v-if="shown.length"
      :posts="shown"
    />
    <p
      v-else
      class="github-blog-empty"
    >
      {{ hasFilter ? (blog.filter?.empty ?? 'No post matches the current filters.') : (blog.noPosts ?? 'No posts yet.') }}
    </p>

    <GithubPagination
      v-if="totalPages > 1 && !hasFilter"
      :current="currentPage"
      :total="totalPages"
      :link="pageLink"
    />
  </div>
</template>
