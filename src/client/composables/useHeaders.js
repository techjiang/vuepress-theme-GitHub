import { useHeaders as useHeadersBase } from '@vuepress/helper/client'
import { usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'

/**
 * Headings of the rendered page, used by the table of contents.
 *
 * The DOM is the source of truth: `@vuepress/helper` scans `[vp-content]`,
 * which is exactly the wrapper the theme puts around `Content`.
 *
 * Note the ignore list: the renderer nests the heading text *inside* the
 * `.header-anchor`, so ignoring that selector would strip every title.
 */
export const useHeaders = (levels = [2, 3]) => {
  const frontmatter = usePageFrontmatter()

  return useHeadersBase(
    computed(() => ({
      levels: frontmatter.value.toc === false ? false : levels,
      selector: '[vp-content] :is(h1, h2, h3, h4, h5, h6)',
      ignore: ['.icon', '.badge'],
    })),
  )
}
