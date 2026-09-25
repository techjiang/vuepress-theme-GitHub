import { flattenSidebarLinks, normalizeRoutePath } from './resolveSidebarItems.js'

const serialize = (page) => {
  if (!page) return null
  return {
    text: page.text ?? page.title ?? page.path ?? page.link,
    link: page.path ?? page.link,
  }
}

/**
 * Previous / next page, ordered by the sidebar — which is what readers expect
 * from a docs site. Falls back to the collection order when the current page is
 * not part of the sidebar.
 */
export const resolvePageNav = ({ sidebarItems, routePath, prev, next }) => {
  const links = flattenSidebarLinks(sidebarItems).filter((item) => !item.disabled)
  const current = normalizeRoutePath(routePath)

  const index = links.findIndex((item) => normalizeRoutePath(item.link) === current)

  if (index !== -1) {
    return {
      prev: index > 0 ? serialize(links[index - 1]) : null,
      next: index < links.length - 1 ? serialize(links[index + 1]) : null,
      fromSidebar: true,
    }
  }

  return { prev: serialize(prev), next: serialize(next), fromSidebar: false }
}
