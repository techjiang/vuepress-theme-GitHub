import { useRoute, useRouteLocale } from 'vuepress/client'
import { slugifyCore } from '../../node/utils/slugify.js'
import { computed } from 'vue'
import { useThemeLocaleData } from './useThemeLocaleData.js'

const fallback = { enabled: false, posts: [] }

/** Blog data injected by the theme on the Node side. */
export const useBlogData = () => {
  const data =
    typeof __GITHUB_BLOG__ === 'undefined' ? fallback : __GITHUB_BLOG__

  return computed(() => ({
    ...data,
    postsPath: `${(data.postsPath ?? '/blog/').replace(/\/$/u, '')}/`,
    tagsPath: `${(data.tagsPath ?? '/blog/tags/').replace(/\/$/u, '')}/`,
    archivesPath: `${(data.archivesPath ?? '/blog/archives/').replace(/\/$/u, '')}/`,
  }))
}

/** Posts of the current locale, newest first. */
export const usePosts = () => {
  const blogData = useBlogData()
  const routeLocale = useRouteLocale()

  return computed(() => {
    const prefix = routeLocale.value === '/' ? '/' : routeLocale.value
    return blogData.value.posts
      .filter((post) => post.path.startsWith(prefix))
      .sort((a, b) => {
        const aSticky = a.sticky === true || typeof a.sticky === 'number'
        const bSticky = b.sticky === true || typeof b.sticky === 'number'
        if (aSticky !== bSticky) return aSticky ? -1 : 1
        return b.date - a.date
      })
  })
}

/** Current tag, resolved from the route path. */
export const useCurrentTag = () => {
  const route = useRoute()
  const tags = useTags()

  return computed(() => {
    const raw = route.path.replace(/\/$/u, '').split('/').pop() ?? ''
    const slug = decodeURIComponent(raw)

    // Prefer the tag as written in the post frontmatter, so the heading keeps
    // its casing and spacing instead of the URL slug.
    return (
      tags.value.find(({ name }) => slugifyTag(name) === raw || slugifyTag(name) === slug)?.name ??
      slug.replace(/-/gu, ' ')
    )
  })
}

/** Posts carrying the tag of the current route. */
export const useTagPosts = () => {
  const posts = usePosts()
  const tag = useCurrentTag()

  return computed(() => posts.value.filter((post) => post.tags.includes(tag.value)))
}

/** All tags with their post count, sorted by count then name. */
export const useTags = () => {
  const posts = usePosts()

  return computed(() => {
    const map = new Map()

    for (const post of posts.value) {
      for (const tag of post.tags) {
        map.set(tag, (map.get(tag) ?? 0) + 1)
      }
    }

    return [...map.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  })
}

/** Posts grouped by year → month, newest first. */
export const useArchives = () => {
  const posts = usePosts()

  return computed(() => {
    const years = new Map()

    for (const post of posts.value) {
      const date = new Date(post.date || 0)
      const year = date.getFullYear()
      const month = date.getMonth()

      if (!years.has(year)) years.set(year, new Map())
      const months = years.get(year)
      if (!months.has(month)) months.set(month, [])
      months.get(month).push(post)
    }

    return [...years.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([year, months]) => ({
        year,
        count: [...months.values()].reduce((total, list) => total + list.length, 0),
        months: [...months.entries()]
          .sort((a, b) => b[0] - a[0])
          .map(([month, posts]) => ({ month, posts })),
      }))
  })
}

/**
 * Slug used in tag archive URLs.
 *
 * Shares its implementation with the Node side (`node/utils/slugify.js`) so the
 * generated tag folders and the links pointing at them always agree — the slug
 * is deliberately ASCII only, since VuePress rewrites any other character when
 * it resolves the page path and the link would 404.
 */
export const slugifyTag = slugifyCore

export const formatPostDate = (timestamp, lang) => {
  if (!timestamp) return ''
  try {
    return new Intl.DateTimeFormat(lang || 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(timestamp))
  } catch {
    return new Date(timestamp).toISOString().slice(0, 10)
  }
}

/** Locale level blog options, merged with the root defaults by the theme data plugin. */
export const useBlogLocaleData = () => {
  const themeLocale = useThemeLocaleData()
  return computed(() => themeLocale.value.blog ?? {})
}
