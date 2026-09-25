<script setup>
import { useSiteData } from 'vuepress/client'
import { computed, getCurrentInstance, ref } from 'vue'
import GithubNavbarLinks from './GithubNavbarLinks.vue'
import GithubRepoLink from './GithubRepoLink.vue'
import GithubToggleColorMode from './GithubToggleColorMode.vue'
import GithubToggleSidebar from './GithubToggleSidebar.vue'
import { useDarkMode } from '../composables/useDarkMode.js'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const site = useSiteData()
const themeLocale = useThemeLocaleData()
const isDarkMode = useDarkMode()

const logo = computed(() => {
  const { logo, logoDark } = themeLocale.value
  if (isDarkMode.value && logoDark) return logoDark
  return logo ?? site.value?.themeConfig?.logo ?? null
})

const title = computed(() => site.value?.title ?? '')
const isMenuOpen = ref(false)

// `@vuepress/plugin-slimsearch` registers `<SearchBox>` only when the search
// plugin is enabled, so the slot is guarded instead of assumed.
const hasSearch = computed(() => 'SearchBox' in (getCurrentInstance()?.appContext.components ?? {})
  || searchEnabled.value)
const searchEnabled = computed(() => themeLocale.value.search !== false)
</script>

<template>
  <header class="github-navbar">
    <div class="github-navbar-inner">
      <RouterLink
        class="github-navbar-brand"
        to="/"
        :aria-label="title"
      >
        <img
          v-if="logo"
          class="github-navbar-logo"
          :src="logo"
          :alt="title"
        />
        <svg
          v-else
          class="github-navbar-logo github-navbar-logo-mark"
          viewBox="0 0 16 16"
          width="32"
          height="32"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
          />
        </svg>
        <span
          v-if="title"
          class="github-navbar-title"
        >{{ title }}</span>
      </RouterLink>

      <GithubNavbarLinks class="github-navbar-links" />
      <ClientOnly>
        <SearchBox v-if="hasSearch" />
      </ClientOnly>
      <GithubRepoLink class="github-navbar-repo" />
      <GithubToggleColorMode />
      <GithubToggleSidebar
        :open="isMenuOpen"
        @toggle="isMenuOpen = !isMenuOpen"
      />
    </div>

    <Transition name="github-dropdown">
      <GithubNavbarLinks
        v-if="isMenuOpen"
        class="github-navbar-links-mobile"
        @navigate="isMenuOpen = false"
      />
    </Transition>
  </header>
</template>
