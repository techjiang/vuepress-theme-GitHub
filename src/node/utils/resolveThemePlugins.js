import { isPlainObject } from 'vuepress/shared'
import { activeHeaderLinksPlugin } from '@vuepress/plugin-active-header-links'
import { backToTopPlugin } from '@vuepress/plugin-back-to-top'
import { copyCodePlugin } from '@vuepress/plugin-copy-code'
import { gitPlugin } from '@vuepress/plugin-git'
import { linksCheckPlugin } from '@vuepress/plugin-links-check'
import { mediumZoomPlugin } from '@vuepress/plugin-medium-zoom'
import { nprogressPlugin } from '@vuepress/plugin-nprogress'
import { prismjsPlugin } from '@vuepress/plugin-prismjs'
import { seoPlugin } from '@vuepress/plugin-seo'
import { shikiPlugin } from '@vuepress/plugin-shiki'
import { sitemapPlugin } from '@vuepress/plugin-sitemap'
import { themeDataPlugin } from '@vuepress/plugin-theme-data'

const asOptions = (value) => (isPlainObject(value) ? value : {})

/**
 * Build the plugin list of the theme.
 *
 * `localeOptions` is passed through to `@vuepress/plugin-theme-data`, so the
 * client can read locale level options with `useThemeLocaleData`.
 *
 * @param {import('../types.js').GithubThemeOptions} localeOptions
 */
export const resolveThemePlugins = ({ hostname, themePlugins = {}, ...localeOptions }) => [
  themePlugins.activeHeaderLinks !== false
    ? activeHeaderLinksPlugin({
        headerLinkSelector: 'a.github-sidebar-item',
        headerAnchorSelector: '.header-anchor',
        // Should be greater than the page transition duration.
        delay: 300,
      })
    : [],
  themePlugins.backToTop !== false ? backToTopPlugin(asOptions(themePlugins.backToTop)) : [],
  themePlugins.copyCode !== false ? copyCodePlugin(asOptions(themePlugins.copyCode)) : [],
  themePlugins.git !== false
    ? gitPlugin({
        createdTime: false,
        updatedTime: localeOptions.lastUpdated !== false,
        contributors: localeOptions.contributors !== false,
      })
    : [],
  themePlugins.linksCheck !== false ? linksCheckPlugin(asOptions(themePlugins.linksCheck)) : [],
  themePlugins.mediumZoom !== false
    ? mediumZoomPlugin({
        selector: '.github-markdown-body > img, .github-markdown-body :not(a) > img',
        // Should be greater than the page transition duration.
        delay: 300,
      })
    : [],
  themePlugins.nprogress !== false ? nprogressPlugin() : [],
  themePlugins.prismjs !== false ? prismjsPlugin(asOptions(themePlugins.prismjs)) : [],
  themePlugins.shiki !== false ? shikiPlugin(asOptions(themePlugins.shiki)) : [],
  hostname && themePlugins.seo !== false
    ? seoPlugin({ hostname, ...asOptions(themePlugins.seo) })
    : [],
  hostname && themePlugins.sitemap !== false
    ? sitemapPlugin({ hostname, ...asOptions(themePlugins.sitemap) })
    : [],
  themeDataPlugin({ themeData: localeOptions }),
]
