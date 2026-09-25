<script setup>
import { usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import GithubPagination from './GithubPagination.vue'
import GithubPostList from './GithubPostList.vue'
import { useBlogLocaleData, useBlogPaths, usePagination, usePosts } from '../../composables/useBlog.js'

const frontmatter = usePageFrontmatter()
const blog = useBlogLocaleData()
const paths = useBlogPaths()
const posts = usePosts()

const intro = computed(() => frontmatter.value.intro ?? blog.value.intro ?? '')

// Pagination lives in the composable so the index and the tag listings cannot
// disagree about the page size or the numbering of a route.
const { totalPages, currentPage, paged, pageLink } = usePagination(posts, {
  path: computed(() => paths.value.postsPath),
})
</script>

<template>
  <div class="github-blog">
    <p
      v-if="intro"
      class="github-blog-intro"
    >
      {{ intro }}
    </p>

    <GithubPostList
      v-if="paged.length"
      :posts="paged"
    />
    <p
      v-else
      class="github-blog-empty"
    >
      {{ blog.noPosts ?? 'No posts yet.' }}
    </p>

    <GithubPagination
      v-if="totalPages > 1"
      :current="currentPage"
      :total="totalPages"
      :link="pageLink"
    />
  </div>
</template>
