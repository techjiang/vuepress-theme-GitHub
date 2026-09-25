<script setup>
import GithubListItemLayout from './GithubListItemLayout.vue'
import { useArchives } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()
const archives = useArchives()

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
</script>

<template>
  <div class="github-blog">
    <header class="github-blog-header">
      <h1 class="github-blog-title">
        {{ themeLocale.blog?.archives ?? 'Archives' }}
      </h1>
    </header>

    <section
      v-for="year in archives"
      :key="year.year"
      class="github-archive-year"
    >
      <h2 class="github-archive-year-title">
        {{ year.year }}
        <span class="github-archive-count">{{ year.count }}</span>
      </h2>

      <div
        v-for="month in year.months"
        :key="month.month"
        class="github-archive-month"
      >
        <h3 class="github-archive-month-title">
          {{ MONTHS[month.month] }}
        </h3>
        <GithubListItemLayout :items="month.posts" />
      </div>
    </section>
  </div>
</template>
