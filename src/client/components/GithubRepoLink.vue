<script setup>
import { computed } from 'vue'
import { REPO_HOSTS, resolveRepoType } from '../utils/resolveRepoType.js'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()

const repo = computed(() => themeLocale.value.repo)

const repoType = computed(() => resolveRepoType(repo.value))

// The aria label names the host ("Open GitHub repository"), so it follows the
// locale like every other string the theme renders.
const repoHost = computed(() =>
  repoType.value ? REPO_HOSTS[repoType.value].label : 'Repository',
)

const openLabel = computed(() =>
  (themeLocale.value.openRepoLabel ?? 'Open {host} repository').replace('{host}', repoHost.value),
)

const owner = computed(() => {
  if (!repo.value) return null
  try {
    const url = new URL(repo.value)
    const [org, name] = url.pathname.replace(/^\//u, '').replace(/\.git$/u, '').split('/')
    return { org, name }
  } catch {
    return null
  }
})
</script>

<template>
  <a
    v-if="repo"
    class="github-repo-link"
    :href="repo"
    target="_blank"
    rel="noopener noreferrer"
    :aria-label="openLabel"
  >
    <svg
      v-if="repoType === 'github'"
      class="github-repo-icon"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
      />
    </svg>
    <svg
      v-else
      class="github-repo-icon"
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
    <span class="github-repo-name">
      <template v-if="owner">{{ owner.org }} / {{ owner.name }}</template>
      <template v-else>{{ repoHost }}</template>
    </span>
    <span class="github-repo-star">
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
    </span>
  </a>
</template>
