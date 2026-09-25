import { isPlainObject } from 'vuepress/shared'
import { activeHeaderLinksPlugin } from '@vuepress/plugin-active-header-links'
import { autoFrontmatterPlugin } from '@vuepress/plugin-auto-frontmatter'
import { backToTopPlugin } from '@vuepress/plugin-back-to-top'
import { catalogPlugin } from '@vuepress/plugin-catalog'
import { copyCodePlugin } from '@vuepress/plugin-copy-code'
import { feedPlugin } from '@vuepress/plugin-feed'
import { gitPlugin } from '@vuepress/plugin-git'
import { linksCheckPlugin } from '@vuepress/plugin-links-check'
import { mediumZoomPlugin } from '@vuepress/plugin-medium-zoom'
import { nprogressPlugin } from '@vuepress/plugin-nprogress'
import { prismjsPlugin } from '@vuepress/plugin-prismjs'
import { seoPlugin } from '@vuepress/plugin-seo'
import { shikiPlugin } from '@vuepress/plugin-shiki'
import { sitemapPlugin } from '@vuepress/plugin-sitemap'
import { slimsearchPlugin } from '@vuepress/plugin-slimsearch'
import { themeDataPlugin } from '@vuepress/plugin-theme-data'

const asOptions = (value) => (isPlainObject(value) ? value : {})

/**
 * Assemble the plugin list of the theme.
 *
 * The theme ships its own markup, so the plugins here only cover behaviour that
 * is awkward to re-implement: search indexing, git metadata, code
 * highlighting, SEO and so on.
 *
 * @param {Record<string, any>} localeOptions
 */
export const resolveThemePlugins = ({ hostname, themePlugins = {}, ...localeOptions }) => {  const search = themePlugins.slimsearch ?? themePlugins.search ?? localeOptions.search ?? true

  const plugins = []

  if (themePlugins.activeHeaderLinks !== false) {
    plugins.push(
      activeHeaderLinksPlugin({
        headerLinkSelector: '.github-toc-link',
        headerAnchorSelector: '.header-anchor',
        delay: 100,
        offset: 0,
        ...asOptions(themePlugins.activeHeaderLinks),
      }),
    )
  }

  if (themePlugins.autoFrontmatter !== false) {
    plugins.push(
      autoFrontmatterPlugin(
        themePlugins.autoFrontmatter ?? {
          // Derive `date` for posts from the git commit time so the blog can be
          // sorted without the author maintaining a date by hand. Explicit
          // frontmatter still wins.
          filter: '**/*.md',
          handle: (data) => {
            if (data.date === undefined && data.gitCreatedTime) {
              data.date = data.gitCreatedTime
            }
            return data
          },
        },
      ),
    )
  }

  if (themePlugins.backToTop !== false) {
    plugins.push(backToTopPlugin(asOptions(themePlugins.backToTop)))
  }

  if (themePlugins.catalog !== false) {
    const postsDir = localeOptions.blog?.postsDir ?? 'posts'

    plugins.push(
      catalogPlugin({
        level: 2,
        index: true,
        frontmatter: () => ({ index: false }),
        // A directory index for the posts folder would compete with the blog
        // listing, so it is excluded by default.
        exclude: [new RegExp(`^/${postsDir}/?$`, 'u')],
        locales: {
          '/': { title: 'Catalog', empty: 'No pages found' },
          '/zh/': { title: '目录', empty: '没有找到页面' },
        },
        ...asOptions(themePlugins.catalog),
      }),
    )
  }

  if (themePlugins.copyCode !== false) {
    plugins.push(copyCodePlugin(asOptions(themePlugins.copyCode)))
  }

  if (themePlugins.feed !== false && hostname) {
    plugins.push(feedPlugin({ hostname, ...asOptions(themePlugins.feed) }))
  }

  if (themePlugins.git !== false) {
    plugins.push(
      gitPlugin({
        createdTime: true,
        updatedTime: localeOptions.lastUpdated !== false,
        contributors: localeOptions.contributors !== false,
        ...asOptions(themePlugins.git),
      }),
    )
  }

  if (themePlugins.linksCheck !== false) {
    plugins.push(linksCheckPlugin(asOptions(themePlugins.linksCheck)))
  }

  if (themePlugins.mediumZoom !== false) {
    plugins.push(
      mediumZoomPlugin({
        selector: '.github-markdown-body > img, .github-markdown-body :not(a) > img',
        delay: 200,
        ...asOptions(themePlugins.mediumZoom),
      }),
    )
  }

  if (themePlugins.nprogress !== false) {
    plugins.push(nprogressPlugin())
  }

  if (themePlugins.prismjs !== false && themePlugins.shiki === undefined) {
    plugins.push(prismjsPlugin(asOptions(themePlugins.prismjs)))
  }

  if (themePlugins.shiki !== false) {
    plugins.push(
      shikiPlugin({
        themes: { light: 'github-light', dark: 'github-dark' },
        ...asOptions(themePlugins.shiki),
      }),
    )
  }

  if (themePlugins.seo !== false && hostname) {
    plugins.push(seoPlugin({ hostname, ...asOptions(themePlugins.seo) }))
  }

  if (themePlugins.sitemap !== false && hostname) {
    plugins.push(sitemapPlugin({ hostname, ...asOptions(themePlugins.sitemap) }))
  }

  if (search !== false) {
    plugins.push(
      slimsearchPlugin({
        indexContent: true,
        suggestion: true,
        ...asOptions(search),
      }),
    )
  }

  plugins.push(themeDataPlugin({ themeData: localeOptions }))

  return plugins
}
