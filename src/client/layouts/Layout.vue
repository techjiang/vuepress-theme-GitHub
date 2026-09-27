<script setup>
import { usePageFrontmatter, usePageLang, useRoutePath } from 'vuepress/client'
import { computed, provide, ref, watch } from 'vue'
import GithubBackToTop from '../components/GithubBackToTop.vue'
import GithubCodeBlocks from '../components/GithubCodeBlocks.vue'
import GithubHeadingAnchor from '../components/GithubHeadingAnchor.vue'
import GithubFooter from '../components/GithubFooter.vue'
import GithubNavbar from '../components/GithubNavbar.vue'
import GithubPage from '../components/GithubPage.vue'
import GithubPageHeader from '../components/GithubPageHeader.vue'
import GithubReadingProgress from '../components/GithubReadingProgress.vue'
import GithubSidebar from '../components/GithubSidebar.vue'
import GithubToc from '../components/GithubToc.vue'
import GithubArchivesLayout from '../components/blog/GithubArchivesLayout.vue'
import GithubPostListLayout from '../components/blog/GithubPostListLayout.vue'
import GithubTagIndexLayout from '../components/blog/GithubTagIndexLayout.vue'
import GithubTagLayout from '../components/blog/GithubTagLayout.vue'
import GithubHome from '../components/home/GithubHome.vue'
import { useHeaders } from '../composables/useHeaders.js'
import { useSidebarItems } from '../composables/useSidebarItems.js'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const BLOG_LAYOUTS = {
  blog: GithubPostListLayout,
  tag: GithubTagLayout,
  tags: GithubTagIndexLayout,
  archives: GithubArchivesLayout,
}

const frontmatter = usePageFrontmatter()
const routePath = useRoutePath()
const pageLang = usePageLang()
const sidebarItems = useSidebarItems()
const themeLocale = useThemeLocaleData()

// The theme owns a single registered layout, so the view is selected through
// frontmatter (`home` / `blogView`) and every page keeps the same shell.
const view = computed(() => {
  if (frontmatter.value.home === true) return 'home'
  return frontmatter.value.blogView ?? 'page'
})

const isHome = computed(() => view.value === 'home')
const blogLayout = computed(() => BLOG_LAYOUTS[view.value] ?? null)
const isPlain = computed(() => !isHome.value && !blogLayout.value)

const hasSidebar = computed(
  () => isPlain.value && frontmatter.value.sidebar !== false && sidebarItems.value.length > 0,
)

const headers = useHeaders()

const hasToc = computed(
  () => isPlain.value && frontmatter.value.toc !== false && headers.value.length > 0,
)

const isNotFound = computed(() => routePath.value === '/404.html')

/**
 * "Collapse all" for the sidebar groups.
 *
 * The groups themselves own their open state — that is what makes a click
 * instant — so the only way to close the one holding the current page is a
 * signal they all listen to. It is dropped on navigation, otherwise the next
 * page would open with every group still closed.
 */
const collapseSidebar = ref(false)
provide('githubSidebarCollapse', collapseSidebar)
watch(routePath, () => {
  collapseSidebar.value = false
})

const skipToContent = computed(() => themeLocale.value.skipToContent ?? 'Skip to content')
</script>

<template>
  <div
    class="github-theme"
    :class="{
      'has-sidebar': hasSidebar,
      'has-toc': hasToc,
      'is-home': isHome,
      'is-blog': !!blogLayout,
      [`view-${view}`]: true,
    }"
    :lang="pageLang || undefined"
  >
    <a
      class="github-skip-link"
      href="#github-main-content"
    >{{ skipToContent }}</a>

    <!-- Purely decorative, and driven by a CSS variable the scroll handler
         writes, so it never re-renders the shell. -->
    <ClientOnly>
      <GithubReadingProgress />
    </ClientOnly>

    <GithubNavbar>
      <template #drawer>
        <GithubSidebar
          v-if="hasSidebar"
          :items="sidebarItems"
          drawer
        />
      </template>
    </GithubNavbar>

    <!--
      The home view is wrapped in the same `main` landmark as every other view.
      It used to be rendered on its own, which left the page with no `main` at
      all *and* a skip link pointing at an id that did not exist — so the first
      Tab did nothing on the page most visitors land on.
    -->
    <main
      v-if="isHome"
      id="github-main-content"
      class="github-theme-main github-theme-main-home"
      tabindex="-1"
    >
      <GithubHome />
    </main>

    <div
      v-else
      class="github-theme-container"
    >
      <GithubSidebar
        v-if="hasSidebar"
        :items="sidebarItems"
        class="github-sidebar-rail"
      />

      <main
        id="github-main-content"
        class="github-theme-main"
        tabindex="-1"
      >
        <!-- One column: the heading and the view it belongs to share a width,
             so a centred listing does not leave its title behind. -->
        <div
          v-if="blogLayout"
          class="github-blog-view"
        >
          <GithubPageHeader />
          <component :is="blogLayout" />
        </div>
        <GithubPage v-else />
      </main>

      <!--
        The table of contents is built from the rendered DOM, which only exists
        on the client, so it is rendered in `ClientOnly`. The server would
        otherwise emit an empty `<nav>` the client immediately fills in, which
        is a hydration mismatch.
      -->
      <ClientOnly>
        <GithubToc
          v-if="hasToc"
          :headers="headers"
        />
      </ClientOnly>
    </div>

    <GithubFooter v-if="!isNotFound" />
    <GithubBackToTop v-if="themeLocale.backToTop !== false" />

    <!-- Annotates the rendered code blocks (language badge, copy button). It
         renders nothing itself, so it can sit next to the content. -->
    <GithubCodeBlocks v-if="!isHome" />

    <!-- Turns a heading anchor click into a copied permalink. Renders nothing
         itself and only observes clicks the browser already handles. -->
    <GithubHeadingAnchor v-if="!isHome" />
  </div>
</template>
