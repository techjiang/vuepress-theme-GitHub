<script setup>
import { usePageData, usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'
import { resolveEditLink } from '../utils/resolveEditLink.js'

const page = usePageData()
const frontmatter = usePageFrontmatter()
const themeLocale = useThemeLocaleData()

const editLink = computed(() => {
  const { repo, editLink, docsDir, docsBranch, editLinkPattern } = themeLocale.value
  if (editLink === false || frontmatter.value.editLink === false) return null
  return resolveEditLink(
    { repo, docsDir, docsBranch, editLinkPattern },
    { filePathRelative: page.value.filePathRelative },
  )
})

const lastUpdated = computed(() => {
  if (themeLocale.value.lastUpdated === false || frontmatter.value.lastUpdated === false) return 0
  return page.value.git?.updatedTime ?? 0
})

/**
 * Contributors of the page, shaped for rendering.
 *
 * The git plugin reports `{ name, username, email, commits }`; `username` is
 * empty on a host that does not expose one (CNB does not), and there is no
 * `avatar` at all. Reading `username` and `avatar` directly produced an empty,
 * invisible anchor per contributor — `<a title="">` with nothing inside — which
 * is both a rendering bug and an accessibility one (a focusable link with no
 * accessible name). The avatar URL is therefore derived from the username when
 * there is one, and every other field falls back to `name`/`email`.
 */
const contributorLabel = (contributor) =>
  contributor.username || contributor.name || contributor.email || ''

const contributors = computed(() => {
  if (themeLocale.value.contributors === false || frontmatter.value.contributors === false) {
    return []
  }

  return (page.value.git?.contributors ?? [])
    .map((contributor) => {
      const label = contributorLabel(contributor)
      return {
        label,
        avatar:
          contributor.avatar ||
          (contributor.username
            ? `https://avatars.githubusercontent.com/${contributor.username}?size=40`
            : ''),
        commits: contributor.commits ?? 0,
      }
    })
    .filter((contributor) => contributor.label)
})

const formatDate = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)

  try {
    return new Intl.DateTimeFormat(page.value.lang || 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date)
  } catch {
    return date.toISOString()
  }
}
</script>

<template>
  <footer class="github-page-meta">
    <div class="github-page-meta-left">
      <a
        v-if="editLink"
        class="github-edit-link"
        :href="editLink"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61Zm.176 4.823L9.75 4.81l-6.286 6.287a.253.253 0 0 0-.064.108l-.558 1.953 1.953-.558a.253.253 0 0 0 .108-.064Zm1.238-3.763a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354Z"
          />
        </svg>
        {{ themeLocale.editLinkText ?? 'Edit this page' }}
      </a>
    </div>

    <div class="github-page-meta-right">
      <span
        v-if="lastUpdated"
        class="github-last-updated"
      >
        {{ themeLocale.lastUpdatedText ?? 'Last Updated' }}:
        {{ formatDate(lastUpdated) }}
      </span>

      <span
        v-if="contributors.length"
        class="github-contributors"
      >
        <span class="github-contributors-text">{{ themeLocale.contributorsText ?? 'Contributors' }}:</span>
        <!-- A `span`, not an `a`: the theme has no profile URL to point at, and
             an anchor without an `href` is not a link — it only added an empty
             tab stop per contributor. The name is in the markup so the avatar
             has an accessible name even when the image fails to load. -->
        <span
          v-for="contributor in contributors"
          :key="contributor.label"
          class="github-contributor"
          :title="contributor.label"
        >
          <img
            v-if="contributor.avatar"
            class="github-contributor-avatar"
            :src="contributor.avatar"
            :alt="contributor.label"
            loading="lazy"
          />
          <span
            v-else
            class="github-contributor-initial"
            aria-hidden="true"
          >{{ contributor.label.slice(0, 1).toUpperCase() }}</span>
          <span class="github-contributor-name">{{ contributor.label }}</span>
        </span>
      </span>
    </div>
  </footer>
</template>
