import { inferRoutePath, isPlainObject } from 'vuepress/shared'

/**
 * Resolve the sidebar items for the current page.
 *
 * Page frontmatter wins over the locale config; both may be an array of items
 * or a record keyed by path prefix.
 *
 * @param {Record<string, unknown>} frontmatter
 * @param {Record<string, any>} themeLocaleData
 * @param {string} routePath
 * @returns {import('vuepress').SidebarItem[]}
 */
export const resolveSidebarItems = (frontmatter, themeLocaleData, routePath) => {
  const sidebar = frontmatter.sidebar ?? themeLocaleData.sidebar ?? false
  const sidebarDepth = frontmatter.sidebarDepth ?? themeLocaleData.sidebarDepth ?? 2

  if (sidebar === false || (Array.isArray(sidebar) && sidebar.length === 0)) {
    return []
  }

  if (Array.isArray(sidebar)) {
    return normalizeSidebar(sidebar, sidebarDepth)
  }

  if (isPlainObject(sidebar)) {
    // Longest matching prefix wins, so nested configs can override parents.
    const matched = Object.entries(sidebar)
      .filter(([prefix]) => routePath.startsWith(prefix))
      .sort(([a], [b]) => b.length - a.length)[0]

    return matched ? normalizeSidebar(matched[1], sidebarDepth) : []
  }

  return []
}

/**
 * Turn the string shorthand (`'/guide/setup.md'`) into a full item, convert
 * source paths into route paths, and carry `depth` down to every level.
 *
 * @param {Array<string | import('vuepress').SidebarItem>} items
 * @param {number} sidebarDepth
 * @returns {import('vuepress').SidebarItem[]}
 */
const normalizeSidebar = (items, sidebarDepth) =>
  items.map((item) => {
    const normalized =
      typeof item === 'string'
        ? { text: resolveText(item), link: inferRoutePath(item) }
        : { ...item }

    if (normalized.link) {
      normalized.link = inferRoutePath(normalized.link)
    }

    normalized.depth = sidebarDepth

    if (normalized.children) {
      normalized.children = normalizeSidebar(normalized.children, sidebarDepth)
    }

    return normalized
  })

/**
 * Fall back to the last path segment when the shorthand carries no title.
 */
const resolveText = (link) => {
  const segments = link.replace(/\/$/, '').split('/')
  const segment = segments.pop() ?? ''

  if (/^readme$/i.test(segment.replace(/\.md$/, ''))) {
    // `README.md` is the index of its directory, so name it after the parent.
    const parent = segments.pop()
    return parent ? capitalize(parent) : 'Home'
  }

  return capitalize(segment.replace(/\.md$/, ''))
}

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)
