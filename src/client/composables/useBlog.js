import { usePageFrontmatter, useRoute, useRouteLocale, useRoutePath } from 'vuepress/client'
import { slugifyCore } from '../../node/utils/slugify.js'
import { localeOf, resolveTagPath } from '../utils/localeOf.js'
import { relatedScore } from '../utils/relatedPosts.js'
import { computed } from 'vue'
import { useThemeLocaleData } from './useThemeLocaleData.js'

const fallback = {
  enabled: false,
  posts: [],
  tagsPath: '/blog/tags/',
  localePaths: ['/'],
  tagSlugs: {},
}

/** Blog data injected by the theme on the Node side. */
export const useBlogData = () => {
  const data = typeof __GITHUB_BLOG__ === 'undefined' ? fallback : __GITHUB_BLOG__

  return computed(() => ({
    ...data,
    postsPath: withSlash(data.postsPath, '/blog/'),
    tagsPath: withSlash(data.tagsPath, '/blog/tags/'),
    archivesPath: withSlash(data.archivesPath, '/blog/archives/'),
  }))
}

/**
 * Route of the current locale's blog, normalised to a trailing slash.
 *
 * The injected payload only carries the root locale's routes, but a locale is
 * free to move its blog (`/zh/blog/`). The theme locale options are the source
 * of truth; the payload is the fallback for a locale that does not set them.
 */
export const useBlogPaths = () => {
  const themeLocale = useThemeLocaleData()
  const blogData = useBlogData()
  const localePath = useRouteLocale()

  return computed(() => {
    const blog = themeLocale.value.blog ?? {}

    return {
      postsPath: withSlash(blog.postsPath, blogData.value.postsPath),
      tagsPath: withSlash(blog.tagsPath, blogData.value.tagsPath),
      archivesPath: withSlash(blog.archivesPath, blogData.value.archivesPath),
      localePath: localePath.value || '/',
    }
  })
}

/**
 * Slug of a tag, as it appears in the archive route of the current locale.
 *
 * The map is built on the Node side and shipped in the payload, so the link and
 * the folder are the same string: two tags can never collapse onto one archive
 * (which would silently show the wrong posts), and a tag added later cannot move
 * an existing folder. The local `slugifyTag` computation is only the fallback
 * for a tag that reached the client without passing through the payload.
 */
export const useTagSlug = () => {
  const blogData = useBlogData()
  const localePath = useRouteLocale()

  return (tag) => {
    const locale = localePath.value || '/'
    const map = blogData.value.tagSlugs?.[locale] ?? blogData.value.tagSlugs?.['/'] ?? {}
    return map[tag] ?? slugifyTag(tag)
  }
}

/**
 * Route of a post's tag archive, in the locale the post is listed in.
 *
 * A post rendered inside `/zh/` must link to the Chinese archive; building the
 * link from the root options sends the reader to a page that lists a different
 * language's posts — or to no page at all when the tag only exists here.
 */
export const useTagPath = () => {
  const paths = useBlogPaths()
  const tagSlug = useTagSlug()

  return (tag) => resolveTagPath(paths.value.tagsPath, tagSlug(tag), paths.value.localePath)
}

const withSlash = (value, fallback) => `${String(value ?? fallback).replace(/\/$/u, '')}/`

/**
 * Posts of the current locale, newest first.
 *
 * Sorting matches the Node side exactly: sticky first, then date descending,
 * with the path as the last tiebreaker so two posts can never swap places
 * between the server render and the client one.
 */
export const usePosts = () => {
  const blogData = useBlogData()
  const localePath = useRouteLocale()

  return computed(() =>
    blogData.value.posts
      // The payload carries every locale's posts, so each locale filter keeps
      // only its own. Shortest locale wins for the root, longest for a nested
      // locale — the same rule VuePress uses to resolve a page's locale.
      .filter((post) => localeOf(post.path, blogData.value.localePaths) === (localePath.value || '/'))
      .sort(
        (a, b) =>
          (b.sticky ?? 0) - (a.sticky ?? 0) ||
          (b.date ?? 0) - (a.date ?? 0) ||
          a.path.localeCompare(b.path),
      ),
  )
}

/** The post the current route renders, or `null` on any other page. */
export const useCurrentPost = () => {
  const posts = usePosts()
  const routePath = useRoutePath()

  return computed(
    () =>
      posts.value.find(
        (post) => normalizeRoute(post.path) === normalizeRoute(routePath.value),
      ) ?? null,
  )
}

/** Two route spellings of the same page (`/a/` and `/a.html`). */
const normalizeRoute = (value) =>
  String(value ?? '')
    .replace(/\/(?:index|readme)\.html$/iu, '/')
    .replace(/\.html$/u, '/')

/**
 * Posts related to the one being read, best match first.
 *
 * Scored by shared tags, which is the only signal the client has: the post body
 * is not in the payload, so a content-similarity score would mean shipping every
 * article to the browser.
 *
 * Only posts of the *same locale* are considered. A tag name is not a locale
 * (`shared` can mean one thing in `posts/` and another in `zh/posts/`), so
 * crossing the boundary would link a Chinese article to an unrelated English one
 * — the same mistake the tag archives already guard against.
 *
 * `relatedPosts.tagWeight` exists so a site can weigh overlap; ties break by
 * date, so the list is stable for a fixed post set.
 */
export const useRelatedPosts = () => {
  const blogData = useBlogData()
  const themeLocale = useThemeLocaleData()
  const current = useCurrentPost()
  const routeLocale = useRouteLocale()

  return computed(() => {
    const post = current.value
    if (!post) return []

    const options = themeLocale.value.relatedPosts
    if (options === false || !post.tags.length) return []

    const count = Math.max(1, Number(options?.limit ?? 3) || 3)
    const tagWeight = Number(options?.tagWeight ?? 2) || 2
    const locale = routeLocale.value || '/'

    return blogData.value.posts
      .filter(
        (candidate) =>
          candidate.path !== post.path &&
          localeOf(candidate.path, blogData.value.localePaths) === locale,
      )
      .map((candidate) => ({
        post: candidate,
        score: relatedScore(post.tags, candidate.tags, tagWeight),
      }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || (b.post.date ?? 0) - (a.post.date ?? 0))
      .slice(0, count)
      .map(({ post: candidate }) => candidate)
  })
}

/** Tag of the current route, as written in the post frontmatter. */
export const useCurrentTag = () => {
  const route = useRoute()
  const tags = useTags()

  return computed(() => {
    const raw = route.path.replace(/\/$/u, '').split('/').pop() ?? ''
    let slug = raw
    try {
      slug = decodeURIComponent(raw)
    } catch {
      // `decodeURIComponent` throws on a hand written `%`; fall back to the raw
      // segment instead of taking the whole page down.
    }

    // Prefer the tag as written in the post frontmatter, so the heading keeps
    // its casing and spacing instead of the URL slug.
    return (
      tags.value.find(({ name }) => slugifyTag(name) === raw || slugifyTag(name) === slug)?.name ??
      slug.replace(/-/gu, ' ')
    )
  })
}

/** Posts carrying the tag of the current route. */
export const useTagPosts = (tag = useCurrentTag()) => {
  const posts = usePosts()

  return computed(() => posts.value.filter((post) => post.tags.includes(tag.value)))
}

/**
 * Paginate a list for the *generated* pages.
 *
 * `perPage` is read from the frontmatter first: the Node side stamps every
 * generated page with the page size it used, and both sides have to agree or a
 * route exists with no link to it (or a link exists with no route).
 */
export const usePagination = (items, { path }) => {
  const frontmatter = usePageFrontmatterSafe()
  const blog = useBlogLocaleData()

  const perPage = computed(() =>
    Math.max(1, Number(frontmatter.value.perPage ?? blog.value.perPage ?? 12) || 1),
  )

  const pagination = computed(
    () => frontmatter.value.page !== undefined || blog.value.pagination !== false,
  )

  const currentPage = computed(() => {
    const page = Number(frontmatter.value.page ?? 1)
    return Number.isFinite(page) && page > 0 ? Math.trunc(page) : 1
  })

  const totalPages = computed(() =>
    pagination.value ? Math.max(1, Math.ceil(items.value.length / perPage.value)) : 1,
  )

  const safePage = computed(() => Math.min(Math.max(currentPage.value, 1), totalPages.value))

  const paged = computed(() =>
    pagination.value
      ? items.value.slice((safePage.value - 1) * perPage.value, safePage.value * perPage.value)
      : items.value,
  )

  const base = computed(() => withSlash(path?.value ?? '/blog/'))
  const pageLink = (page) => (page <= 1 ? base.value : `${base.value}page/${page}/`)

  return { perPage, currentPage: safePage, totalPages, paged, pageLink }
}

/**
 * Page frontmatter, with a fallback for a context without a VuePress app.
 *
 * `usePageFrontmatter` injects the current page; calling it outside a component
 * (a plain `node` test that imports the module) would throw, and a lazy test
 * suite should not have to boot VuePress to check a pagination rule.
 */
const usePageFrontmatterSafe = () => {
  try {
    return usePageFrontmatter()
  } catch {
    return computed(() => ({}))
  }
}

/** All tags with their post count, sorted by count then name. */
export const useTags = () => {
  const posts = usePosts()

  return computed(() => {
    const map = new Map()

    for (const post of posts.value) {
      for (const tag of post.tags) {
        const key = tag.toLowerCase()
        const entry = map.get(key)
        if (entry) entry.count += 1
        else map.set(key, { name: tag, count: 1 })
      }
    }

    return [...map.values()].sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name),
    )
  })
}

/** Posts grouped by year → month, newest first. */
export const useArchives = () => {
  const posts = usePosts()

  return computed(() => {
    const years = new Map()

    for (const post of posts.value) {
      // A timestamp of 0 means the post has no usable date; it belongs in the
      // listing but not in an archive that would be headed `1970`.
      if (!post.date) continue

      const date = new Date(post.date)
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
          .map(([month, posts]) => ({ month, posts, count: posts.length })),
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

/** Locale aware date formatting, with a stable fallback for old runtimes. */
export const formatPostDate = (timestamp, lang) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)

  try {
    return new Intl.DateTimeFormat(lang || 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date)
  } catch {
    return date.toISOString().slice(0, 10)
  }
}

/** Locale level blog options, merged with the root defaults by the theme data plugin. */
export const useBlogLocaleData = () => {
  const themeLocale = useThemeLocaleData()
  return computed(() => themeLocale.value.blog ?? {})
}

