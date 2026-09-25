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
      await createBlogPages(app, localeOptions.locales['/'])
    },

    define: (app) => defineBlogData(app, localeOptions.locales['/']),

    plugins: resolveThemePlugins(localeOptions),
  }
}
