import { isPlainObject } from 'vuepress/shared'
import { resolveHref } from './resolveHref.js'

const isArray = Array.isArray

/**
 * Pick the sidebar config that applies to `routePath`.
 *
 * Follows the VuePress rule: the longest matching key wins, with `'/'` as the
 * fallback; an array config applies everywhere.
 */
const resolveConfigItems = (sidebarConfig, routePath, routeLocale) => {
  if (!sidebarConfig) return []
  if (isArray(sidebarConfig)) return sidebarConfig

  if (isPlainObject(sidebarConfig)) {
    // On a nested locale the *keys* are unprefixed while the routes are not
    // (`/guide/` the key, `/zh/guide/` the route), so both spellings have to be
    // compared before the longest match is picked. Without the locale-stripped
    // form, `/zh/guide/` only ever matched the `'/'` fallback and the whole
    // sidebar came from the wrong branch.
    const candidates = Object.keys(sidebarConfig).filter(
      (key) => routePath.startsWith(key) || routePath.startsWith(`${routeLocale ?? ''}${key}`),
    )
    const matched = candidates.sort((a, b) => b.length - a.length)[0]

    return matched ? sidebarConfig[matched] : []
  }

  return []
}

/** Capitalise a humanised path segment. */
const titleize = (value) => {
  const text = value.replace(/[-_]+/gu, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Sidebar label for a link, used when the config does not spell one out.
 *
 * `/guide/getting-started.md` → `Getting started`
 * `/guide/README.md` → `Guide` (the folder, since README names the section)
 */
const humanizeLink = (link) => {
  const clean = String(link).replace(/\.(md|html)$/u, '').replace(/\/$/u, '')
  const parts = clean.split('/').filter(Boolean)
  const last = parts[parts.length - 1]

  if (!last || /^(readme|index)$/iu.test(last)) {
    return titleize(parts[parts.length - 2] ?? 'Overview')
  }

  return titleize(last)
}

const normalizeItem = (item, routeLocale) => {
  if (typeof item === 'string') {
    return { text: humanizeLink(item), link: resolveHref(item, routeLocale) }
  }
  if (!item || typeof item !== 'object') return null

  // `link` is resolved to the route the router will actually land on, so active
  // matching works whether the config says `/guide/README.md` or `/guide/`.
  return item.link
    ? { ...item, text: item.text ?? humanizeLink(item.link), link: resolveHref(item.link, routeLocale) }
    : { ...item }
}

/**
 * Sidebar items for the current route.
 *
 * @param {Record<string, any>} frontmatter page frontmatter
 * @param {Record<string, any>} themeLocaleData theme options of the locale
 * @param {string} routePath
 */
export const resolveSidebarItems = (frontmatter, themeLocaleData, routePath, routeLocale) => {
  const sidebar = frontmatter.sidebar ?? themeLocaleData.sidebar ?? false

  if (sidebar === false || sidebar === undefined) return []

  const items = sidebar === 'heading' ? [] : resolveConfigItems(sidebar, routePath, routeLocale)
  const extra = frontmatter.sidebarExtra ?? themeLocaleData.sidebarExtra ?? []

  const normalize = (list, depth = 0) =>
    list
      .map((item) => normalizeItem(item, routeLocale))
      .filter(Boolean)
      .map((item) => ({
        ...item,
        depth,
        children: item.children?.length ? normalize(item.children, depth + 1) : undefined,
      }))

  return [...normalize(items), ...normalize(extra)]
}

/** Flatten leaf items that have a link, in display order. */
export const flattenSidebarLinks = (items = []) => {
  const links = []

  const walk = (list) => {
    for (const item of list) {
      if (item.children) walk(item.children)
      else if (item.link) links.push(item)
    }
  }

  walk(items)

  return links
}

/** Normalize a route or link so `/guide/`, `/guide/index.html` and `/guide` agree. */
export const normalizeRoutePath = (path) =>
  String(path)
    .replace(/\.(md|html)$/u, '')
    .replace(/\/(?:index|readme)$/iu, '')
    .replace(/\/$/u, '') || '/'

/** Whether the current route is this item, or inside it. */
export const isActiveItem = (itemLink, routePath) => {
  if (!itemLink) return false
  const link = normalizeRoutePath(itemLink)
  const path = normalizeRoutePath(routePath)

  return path === link || (link !== '/' && path.startsWith(`${link}/`))
}
