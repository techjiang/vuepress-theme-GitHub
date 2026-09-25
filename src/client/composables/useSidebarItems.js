import { usePageFrontmatter, useRouteLocale, useRoutePath } from 'vuepress/client'
import { computed } from 'vue'
import { resolveSidebarItems } from '../utils/resolveSidebarItems.js'
import { useThemeLocaleData } from './useThemeLocaleData.js'

/**
 * Sidebar items for the current page.
 *
 * Resolved during `setup` instead of in a watcher: the layout branches on the
 * result, so a deferred value would render differently on the server than on
 * the client and break hydration.
 */
export const useSidebarItems = () => {
  const themeLocaleData = useThemeLocaleData()
  const frontmatter = usePageFrontmatter()
  const routeLocale = useRouteLocale()
  const routePath = useRoutePath()

  const source = computed(() =>
    resolveSidebarItems(
      frontmatter.value,
      themeLocaleData.value,
      routePath.value,
      routeLocale.value,
    ),
  )

  return source
}

/**
 * Kept for compatibility with older client configs that called a setup helper.
 * The items are now derived directly, so there is nothing to register.
 */
export const setupSidebarItems = () => {}
