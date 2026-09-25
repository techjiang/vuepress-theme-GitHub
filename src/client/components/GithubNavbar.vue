<script setup>
import { useSiteLocaleData, withBase } from 'vuepress/client'
import { computed } from 'vue'
import GithubNavbarLinks from './GithubNavbarLinks.vue'
import GithubRepoLink from './GithubRepoLink.vue'
import GithubToggleColorMode from './GithubToggleColorMode.vue'
import { useThemeLocaleData } from '../composables/index.js'

const site = useSiteLocaleData()
const themeLocale = useThemeLocaleData()

const logo = computed(() => themeLocale.value.logo)
const title = computed(() => site.value.title)
</script>

<template>
  <header class="github-header">
    <div class="github-header-inner">
      <a class="github-header-brand" :href="withBase('/')">
        <img v-if="logo" class="github-header-logo" :src="withBase(logo)" :alt="title" />
        <span class="github-header-title">{{ title }}</span>
      </a>

      <GithubNavbarLinks />

      <div class="github-header-actions">
        <GithubRepoLink />
        <GithubToggleColorMode />
      </div>
    </div>
  </header>
</template>
