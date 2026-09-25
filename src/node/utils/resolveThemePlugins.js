import { isPlainObject } from 'vuepress/shared'
import { activeHeaderLinksPlugin } from '@vuepress/plugin-active-header-links'
import { autoFrontmatterPlugin } from '@vuepress/plugin-auto-frontmatter'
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
export const resolveThemePlugins = ({ hostname, themePlugins = {}, ...localeOptions }) => {
  const search = themePlugins.slimsearch ?? themePlugins.search ?? localeOptions.search ?? true

  // `themePlugins.backToTop` was the switch of the *plugin* that used to render
  // a second button. The theme now owns the only one, so the flag is forwarded
  // to the option the layout reads — a site that turned the plugin off keeps
  // the button off, and nothing silently changes meaning.
  if (themePlugins.backToTop === false) {
    localeOptions.backToTop = false
  }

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

  // No `@vuepress/plugin-back-to-top`: the theme ships its own button
  // (`GithubBackToTop`), and enabling both put *two* controls for the same
  // action on every page, on top of each other. The plugin's button is not
  // styled by this theme, so it rendered as a bare arrow behind the real one.
  // `themePlugins.backToTop` is still honoured — as the switch of the theme's
  // own button, forward to the client through the locale options.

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
