<script setup>
import { computed } from 'vue'
import GithubFooter from '../components/GithubFooter.vue'
import GithubNavbar from '../components/GithubNavbar.vue'
import GithubNotFound from '../components/GithubNotFound.vue'
import GithubReadingProgress from '../components/GithubReadingProgress.vue'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()
const skipToContent = computed(() => themeLocale.value.skipToContent ?? 'Skip to content')
</script>

<template>
  <div class="github-theme github-theme-not-found">
    <!-- Same shell contract as `Layout`: the first Tab stop jumps to the
         content, and `main` carries the id it targets. Without either, a
         keyboard reader had to tab through the whole navbar to reach the
         message — and the skip link on every other page pointed at an id that
         did not exist here. -->
    <a
      class="github-skip-link"
      href="#github-main-content"
    >{{ skipToContent }}</a>

    <GithubNavbar />
    <main
      id="github-main-content"
      class="github-theme-main"
      tabindex="-1"
    >
      <GithubNotFound />
    </main>
    <ClientOnly>
      <GithubReadingProgress />
    </ClientOnly>
    <GithubFooter />
  </div>
</template>
