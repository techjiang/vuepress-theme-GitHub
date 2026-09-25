import { getDirname, path } from 'vuepress/utils'
import { createBlogPages } from './utils/createBlogPages.js'
import { defineBlogData } from './utils/defineBlogData.js'
import { assignDefaultLocaleOptions } from './utils/resolveLocaleOptions.js'
import { resolveThemePlugins } from './utils/resolveThemePlugins.js'

const __dirname = getDirname(import.meta.url)

/**
 * The GitHub-style VuePress theme.
 *
 * Fully standalone: it does not extend `@vuepress/theme-default`, so the whole
 * layout (navbar, sidebar, toc, home, blog, 404) is owned by this package and
 * only depends on `vuepress`, `@vuepress/bundler-vite` and `sass`.
 *
 * @param {Record<string, any>} options
 * @returns {import('vuepress').Theme}
 */
export const githubTheme = (options = {}) => {
  const localeOptions = assignDefaultLocaleOptions(options)

  return {
    name: 'vuepress-theme-github',

    templateBuild: path.resolve(__dirname, '../../templates/build.html'),
    templateDev: path.resolve(__dirname, '../../templates/dev.html'),

    clientConfigFile: path.resolve(__dirname, '../client/config.js'),

    extendsPage: (page) => {
      page.data.filePathRelative = page.filePathRelative
      page.routeMeta.title = page.title
    },

    onInitialized: async (app) => {
      // Every locale with a blog enabled generates its own listing, tag pages
      // and archives; the root locale is the one that also defines the client
      // payload, because that payload is shared by all locales.
      for (const options of Object.values(localeOptions.locales)) {
        await createBlogPages(app, options)
      }
    },

    define: (app) => defineBlogData(app, localeOptions),

    plugins: resolveThemePlugins(localeOptions),
  }
}
