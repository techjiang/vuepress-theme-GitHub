/**
 * Whether the sidebar item is an ancestor of, or equal to, the current route.
 * Used to auto expand groups containing the active page.
 *
 * @param {import('vuepress').SidebarItem} item
 * @param {string} routePath
 * @returns {boolean}
 */
export const isActiveSidebarItem = (item, routePath) => {
  if (item.link === routePath) return true
  if (!item.children) return false
  return item.children.some((child) => isActiveSidebarItem(child, routePath))
}
