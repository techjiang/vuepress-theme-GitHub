<script setup>
import { computed } from 'vue'

const props = defineProps({
  repo: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  language: {
    type: String,
    default: '',
  },
  stars: {
    type: [Number, String],
    default: '',
  },
  forks: {
    type: [Number, String],
    default: '',
  },
  owner: {
    type: String,
    default: '',
  },
})

/**
 * Absolute URL of the repository.
 *
 * A `repo` that already carries a scheme is used verbatim: rewriting it to
 * `github.com` sent a GitLab or CNB card to a page that does not exist. A bare
 * `owner/name` is completed against the host the page is served from, so a self
 * hosted Forge works without yet another option; when there is no `window`
 * (SSR), GitHub is the documented default.
 */
const href = computed(() => {
  const repo = props.repo
  if (/^[a-z][a-z0-9+.-]*:/iu.test(repo) || repo.startsWith('//')) return repo

  try {
    const host = typeof window !== 'undefined' ? window.location.origin : null
    return host ? new URL(`/${repo.replace(/^\//u, '')}`, host).href : `https://github.com/${repo}`
  } catch {
    return `https://github.com/${repo}`
  }
})

const shortName = computed(() => props.repo.replace(/^https?:\/\/[^/]+\//u, ''))
</script>

<template>
  <a
    class="w-repo-card"
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
  >
    <span class="w-repo-card-header">
      <svg
        class="w-repo-card-icon"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z"
        />
      </svg>
      <span class="w-repo-card-name">
        <template v-if="owner">{{ owner }} / </template>{{ shortName }}
      </span>
    </span>

    <span
      v-if="description"
      class="w-repo-card-description"
    >{{ description }}</span>

    <span
      v-if="language || stars || forks"
      class="w-repo-card-meta"
    >
      <span
        v-if="language"
        class="w-repo-card-language"
      >
        <span class="w-repo-card-language-dot" />
        {{ language }}
      </span>
      <span v-if="stars">
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z"
          />
        </svg>
        {{ stars }}
      </span>
      <span v-if="forks">⑂ {{ forks }}</span>
    </span>
  </a>
</template>
