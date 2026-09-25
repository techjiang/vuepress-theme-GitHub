<script setup>
import { useRoutePath, useSiteData } from 'vuepress/client'
import { computed, onUnmounted, watch } from 'vue'
import GithubNavbarLinks from './GithubNavbarLinks.vue'
import GithubRepoLink from './GithubRepoLink.vue'
import GithubToggleColorMode from './GithubToggleColorMode.vue'
import { useDarkMode } from '../composables/useDarkMode.js'
import { useDrawer } from '../composables/useDrawer.js'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'
import { onDrawerNavigate } from '../events/index.js'

const site = useSiteData()
const themeLocale = useThemeLocaleData()
const isDarkMode = useDarkMode()
const routePath = useRoutePath()

const logo = computed(() => {
  const { logo, logoDark } = themeLocale.value
  if (isDarkMode.value && logoDark) return logoDark
  return logo ?? site.value?.themeConfig?.logo ?? null
})

const title = computed(() => site.value?.title ?? '')

// Below 960px the navbar links and the sidebar both hide behind this one
// button, so a single boolean drives them.
const { isOpen: isDrawerOpen, close } = useDrawer()

const searchEnabled = computed(() => themeLocale.value.search !== false)

/**
 * Any link inside the drawer means the reader is done with it.
 *
 * The sidebar groups emit the same signal through the client event bus, because
 * a group heading can be a link as well: activating it navigates *and* expands
 * the group, so the click alone is not the only way that state changes.
 */
const onDrawerClick = (event) => {
  if (!(event.target instanceof Element)) return
  if (event.target.closest('a')) close()
}

/**
 * Opening moves focus into the drawer, which the composable does; it needs the
 * previous state to know whether it is opening or closing.
 */
const toggleDrawer = () => {
  if (isDrawerOpen.value) close()
  else isDrawerOpen.value = true
}

const stopDrawerNavigate = onDrawerNavigate(close)
onUnmounted(stopDrawerNavigate)

// Close on navigation. The drawer also closes when a link is clicked *inside*
// it, because clicking the link of the page you are already on does not change
// the route and the watcher below would never fire.
watch(routePath, close)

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
        <SearchBox v-if="searchEnabled" />
      </ClientOnly>

      <GithubRepoLink class="github-navbar-repo" />
      <GithubToggleColorMode />

      <button
        class="github-navbar-toggle"
        type="button"
        :aria-expanded="isDrawerOpen"
        aria-controls="github-navbar-drawer"
        :aria-label="themeLocale.toggleSidebar ?? 'Toggle navigation'"
        @click="toggleDrawer"
      >
        <svg
          viewBox="0 0 16 16"
          width="16"
          height="16"
          aria-hidden="true"
        >
          <path
            v-if="!isDrawerOpen"
            fill="currentColor"
            d="M1 2.75A.75.75 0 0 1 1.75 2h12.5a.75.75 0 0 1 0 1.5H1.75A.75.75 0 0 1 1 2.75Zm0 5A.75.75 0 0 1 1.75 7h12.5a.75.75 0 0 1 0 1.5H1.75A.75.75 0 0 1 1 7.75ZM1.75 12h12.5a.75.75 0 0 1 0 1.5H1.75a.75.75 0 0 1 0-1.5Z"
          />
          <path
            v-else
            fill="currentColor"
            d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"
          />
        </svg>
      </button>
    </div>

    <Transition name="github-dropdown">
      <div
        v-if="isDrawerOpen"
        id="github-navbar-drawer"
        class="github-navbar-drawer"
        role="dialog"
        aria-modal="true"
        :aria-label="themeLocale.sidebarLabel || themeLocale.toggleSidebar || 'Navigation'"
        @click="onDrawerClick"
      >
        <GithubNavbarLinks />
        <slot name="drawer" />
      </div>
    </Transition>
  </header>
</template>
