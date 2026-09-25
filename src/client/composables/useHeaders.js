import { useHeaders as useHeadersBase } from '@vuepress/helper/client'
import { usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import { useThemeLocaleData } from './useThemeLocaleData.js'

/**
 * Headings of the rendered page, used by the table of contents.
 *
 * The DOM is the source of truth here, and it has to be: VuePress extracts
 * headings while rendering the markdown for the Node side only, so the client
 * page data carries no `headers`. Anything built from them is therefore
 * client-only, which is why `Layout` renders the table of contents inside
 * `<ClientOnly>` — rendering it on the server would produce a `<nav>` the
 * client could not reproduce, and hydration would fail.
 *
 * `sidebarDepth` decides how deep the table goes; frontmatter `toc: false`
 * turns it off. Note the ignore list: the renderer nests the heading text
 * *inside* the `.header-anchor`, so ignoring that selector would strip every
 * title.
 */
export const useHeaders = () => {
  const frontmatter = usePageFrontmatter()
  const themeLocale = useThemeLocaleData()

  return useHeadersBase(
    computed(() => {
      if (frontmatter.value.toc === false) return { levels: false }

      // An `h1` is the page title, so the table always starts at `h2`.
      const depth = Math.min(6, Math.max(2, Number(themeLocale.value.sidebarDepth) || 2))

      return {
        levels: [2, depth],
        selector: '[vp-content] :is(h1, h2, h3, h4, h5, h6)',
        ignore: ['.icon', '.badge'],
      }
    }),
  )
}
