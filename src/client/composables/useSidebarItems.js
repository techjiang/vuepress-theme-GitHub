import { usePageFrontmatter, useRouteLocale, useRoutePath } from 'vuepress/client'
import { computed, ref, watch } from 'vue'
import { resolveSidebarItems } from '../utils/resolveSidebarItems.js'
import { useThemeLocaleData } from './useThemeLocaleData.js'

const sidebarItems = ref([])
let initialized = false

/**
 * Sidebar items of the current page, derived from the page frontmatter and the
 * locale level sidebar config.
 */
export const useSidebarItems = () => computed(() => sidebarItems.value)

/**
 * Keep `sidebarItems` in sync with the current route. Called once from the
 * client config `setup`.
 */
export const setupSidebarItems = () => {
  if (initialized) return
  initialized = true

  const themeLocaleData = useThemeLocaleData()
  const frontmatter = usePageFrontmatter()
  const routeLocale = useRouteLocale()
  const routePath = useRoutePath()

  watch(
    [frontmatter, routeLocale, routePath, themeLocaleData],
    () => {
      sidebarItems.value = resolveSidebarItems(
        frontmatter.value,
        themeLocaleData.value,
        routePath.value,
      )
    },
    { immediate: true },
  )
}
