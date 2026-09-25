<script setup>
import { usePageData, usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'

/**
 * Heading shared by the blog views.
 *
 * A `README` in a section, a paginated listing and an archive all want the same
 * "title + optional description" head, so it lives here instead of being
 * repeated in every blog layout.
 */
const frontmatter = usePageFrontmatter()
const page = usePageData()

// Generated blog pages carry their title in the frontmatter; a markdown page
// has the extracted one in the page data. Both are valid sources.
const title = computed(() => frontmatter.value.title || page.value.title || '')
const description = computed(() => frontmatter.value.description ?? '')
</script>

<template>
  <header
    v-if="title || description"
    class="github-page-header"
  >
    <h1
      v-if="title"
      class="github-page-title"
    >
      {{ title }}
    </h1>
    <p
      v-if="description"
      class="github-page-description"
    >
      {{ description }}
    </p>
  </header>
</template>
