<script setup>
import { computed } from 'vue'
import { usePageLang } from 'vuepress/client'
import GithubListItemLayout from './GithubListItemLayout.vue'
import { useArchives } from '../../composables/useBlog.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

const themeLocale = useThemeLocaleData()
const archives = useArchives()
const lang = usePageLang()

// Month names come from `Intl` so they follow the page language instead of
// always rendering English.
const monthFormatter = computed(() => {
  try {
    return new Intl.DateTimeFormat(lang.value || 'en-US', { month: 'long' })
  } catch {
    return null
  }
})

/**
 * Month name for the archive heading.
 *
 * `Intl` output wins when the runtime has the locale data; otherwise the
 * `archiveMonths` option is used, which is what a non Latin locale needs to
 * override anyway (`Intl` alone always produces a name in the page language).
 */
const monthName = (month) => {
  const configured = themeLocale.value.archiveMonths
  const formatter = monthFormatter.value

  if (Array.isArray(configured) && configured[month]) return configured[month]
  if (!formatter) return String(month + 1)
  return formatter.format(new Date(Date.UTC(2024, month, 1)))
}
</script>

<template>
  <div class="github-blog">
    <p
      v-if="!archives.length"
      class="github-blog-empty"
    >
      {{ themeLocale.noDatedPosts ?? 'No dated posts yet.' }}
    </p>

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
          {{ monthName(month.month) }}
          <span class="github-archive-count">{{ month.count }}</span>
        </h3>
        <GithubListItemLayout :items="month.posts" />
      </div>
    </section>
  </div>
</template>
