<script setup>
import { usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import GithubPagination from './GithubPagination.vue'
import GithubPostList from './GithubPostList.vue'
import { useBlogLocaleData, useBlogPaths, usePosts } from '../../composables/useBlog.js'

const frontmatter = usePageFrontmatter()
const blog = useBlogLocaleData()
const paths = useBlogPaths()
const posts = usePosts()

const intro = computed(() => frontmatter.value.intro ?? blog.value.intro ?? '')

const perPage = computed(() => Math.max(1, Number(frontmatter.value.perPage ?? blog.value.perPage ?? 12) || 1))
const currentPage = computed(() => {
  const page = Number(frontmatter.value.page ?? 1)
  return Number.isFinite(page) && page > 0 ? Math.trunc(page) : 1
})

const paged = computed(() =>
  blog.value.pagination === false
    ? posts.value
    : posts.value.slice((currentPage.value - 1) * perPage.value, currentPage.value * perPage.value),
)

const totalPages = computed(() =>
  blog.value.pagination === false ? 1 : Math.max(1, Math.ceil(posts.value.length / perPage.value)),
)

const safePage = computed(() => Math.min(currentPage.value, totalPages.value))

const pageLink = (page) => {
  const base = paths.value.postsPath.replace(/\/$/u, '')
  return page === 1 ? `${base}/` : `${base}/page/${page}/`
}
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
      :current="safePage"
      :total="totalPages"
      :link="pageLink"
    />
  </div>
</template>
