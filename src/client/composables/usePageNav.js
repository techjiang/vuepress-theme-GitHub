import { usePageData, useRoutePath } from 'vuepress/client'
import { computed } from 'vue'
import { resolvePageNav } from '../utils/resolvePageNav.js'
import { useSidebarItems } from './useSidebarItems.js'

/**
 * Previous / next navigation for the current page.
 */
export const usePageNav = () => {
  const page = usePageData()
  const routePath = useRoutePath()
  const sidebarItems = useSidebarItems()

  return computed(() =>
    resolvePageNav({
      sidebarItems: sidebarItems.value,
      routePath: routePath.value,
      prev: page.value?.prev,
      next: page.value?.next,
    }),
  )
}
