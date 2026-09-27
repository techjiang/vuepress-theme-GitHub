import { usePageData, useRoutePath } from 'vuepress/client'
import { computed } from 'vue'
import { resolveBlogPostNav } from '../utils/resolveBlogPostNav.js'
import { resolvePageNav } from '../utils/resolvePageNav.js'
import { usePosts } from './useBlog.js'
import { useSidebarItems } from './useSidebarItems.js'

/**
 * Previous / next navigation for the current page.
 *
 * Two sources, in order of specificity:
 *
 * 1. A blog post. Posts have no sidebar, so the sidebar walk below finds nothing
 *    and the reader would get VuePress's global collection order — which
 *    interleaves every locale and every non-post page. Blog order (the order the
 *    listing shows) is what a blog reader expects, so it wins on a post.
 * 2. The sidebar. That is the order a docs reader is following, and it is the
 *    fallback for a page with no sidebar (which then uses `prev`/`next`).
 *
 * `resolveBlogPostNav` reports `isPost: false` on any page that is not a post,
 * so the two rules cannot fight over which links to render.
 */
export const usePageNav = () => {
  const page = usePageData()
  const routePath = useRoutePath()
  const sidebarItems = useSidebarItems()
  const posts = usePosts()

  return computed(() => {
    const blogNav = resolveBlogPostNav(routePath.value, posts.value)
    if (blogNav.isPost) return blogNav

    return resolvePageNav({
      sidebarItems: sidebarItems.value,
      routePath: routePath.value,
      prev: page.value?.prev,
      next: page.value?.next,
    })
  })
}
