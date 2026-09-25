<script setup>
import { usePageData, usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import { useThemeLocaleData } from '../composables/index.js'
import { resolveEditLink } from '../utils/index.js'

const page = usePageData()
const frontmatter = usePageFrontmatter()
const themeLocale = useThemeLocaleData()

const editLink = computed(() => {
  if (frontmatter.value.editLink === false) return null
  if (frontmatter.value.editLinkPattern) {
    return resolveEditLink({
      repo: themeLocale.value.repo,
      editLinkPattern: frontmatter.value.editLinkPattern,
      docsBranch: themeLocale.value.docsBranch,
      docsDir: themeLocale.value.docsDir,
      filePathRelative: page.value.filePathRelative,
    })
  }
  if (themeLocale.value.editLink === false) return null
  return resolveEditLink({
    repo: themeLocale.value.repo,
    editLinkPattern: themeLocale.value.editLinkPattern,
    docsBranch: themeLocale.value.docsBranch,
    docsDir: themeLocale.value.docsDir,
    filePathRelative: page.value.filePathRelative,
  })
})

const lastUpdated = computed(() =>
  themeLocale.value.lastUpdated === false ? 0 : (page.value.git?.updatedTime ?? 0),
)

const contributors = computed(() =>
  themeLocale.value.contributors === false ? [] : (page.value.git?.contributors ?? []),
)

const editLinkText = computed(() => themeLocale.value.editLinkText ?? 'Edit this page')

const formatDate = (timestamp) =>
  new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
</script>

<template>
  <footer v-if="editLink || lastUpdated || contributors.length" class="github-page-meta">
    <div v-if="editLink" class="github-page-meta-edit">
      <a :href="editLink.link" target="_blank" rel="noopener noreferrer">
        <svg class="github-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path
            fill="currentColor"
            d="M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.757l8.61-8.61Zm.176 4.823L9.75 4.81l-6.286 6.287a.25.25 0 0 0-.064.108l-.558 1.953 1.953-.558a.25.25 0 0 0 .108-.064l6.286-6.286Zm1.238-1.763a.25.25 0 0 0-.354 0L10.811 5.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354l-1.086-1.086Z"
          />
        </svg>
        {{ editLinkText }}
      </a>
    </div>

    <div class="github-page-meta-info">
      <span v-if="lastUpdated" class="github-page-meta-updated">
        Last updated {{ formatDate(lastUpdated) }}
      </span>

      <span v-if="contributors.length" class="github-page-meta-contributors">
        <img
          v-for="contributor in contributors"
          :key="contributor.username"
          class="github-avatar"
          :src="contributor.avatar"
          :alt="contributor.username"
          :title="contributor.username"
          width="20"
          height="20"
          loading="lazy"
        />
      </span>
    </div>
  </footer>
</template>
