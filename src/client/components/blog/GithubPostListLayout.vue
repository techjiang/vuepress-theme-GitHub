<script setup>
import { usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import GithubPostList from './GithubPostList.vue'
import GithubPagination from './GithubPagination.vue'
import { useBlogLocaleData, usePosts } from '../../composables/useBlog.js'

const frontmatter = usePageFrontmatter()
const blog = useBlogLocaleData()
const posts = usePosts()

const title = computed(() => frontmatter.value.title ?? blog.value.title ?? 'Blog')
const intro = computed(() => frontmatter.value.intro ?? blog.value.intro ?? '')

const perPage = computed(() => frontmatter.value.perPage ?? blog.value.perPage ?? 12)
const currentPage = computed(() => frontmatter.value.page ?? 1)

const paged = computed(() =>
  blog.value.pagination === false
    ? posts.value
    : posts.value.slice((currentPage.value - 1) * perPage.value, currentPage.value * perPage.value),
)

const totalPages = computed(() =>
  blog.value.pagination === false ? 1 : Math.max(1, Math.ceil(posts.value.length / perPage.value)),
)

const pageLink = (page) => {
  const base = (blog.value.postsPath ?? '/blog/').replace(/\/$/u, '')
  return page === 1 ? `${base}/` : `${base}/page/${page}/`
}
</script>

<template>
  <div class="github-blog">
    <header class="github-blog-header">
      <h1 class="github-blog-title">
        {{ title }}
      </h1>
      <p
        v-if="intro"
        class="github-blog-intro"
      >
        {{ intro }}
      </p>
    </header>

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
