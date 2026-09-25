import { getDirname, path } from 'vuepress/utils'
import { assignDefaultLocaleOptions } from './utils/assignDefaultLocaleOptions.js'
import { resolveThemePlugins } from './utils/resolveThemePlugins.js'

const __dirname = getDirname(import.meta.url)

/**
 * Create the GitHub-style theme.
 *
 * @param {import('./types.js').GithubThemeOptions} options
 * @returns {import('vuepress').Theme}
 */
export const githubTheme = (options = {}) => {
  const localeOptions = assignDefaultLocaleOptions(options)

  return {
    name: 'vuepress-theme-github',
    templateBuild: path.resolve(__dirname, '../../templates/build.html'),
    clientConfigFile: path.resolve(__dirname, '../client/config.js'),
    extendsPage: (page) => {
      // Exposed to the client so the page footer can build the edit link.
      page.data.filePathRelative = page.filePathRelative
      // Used by the sidebar to resolve active state through route meta.
      page.routeMeta.title = page.title
    },
    plugins: resolveThemePlugins(localeOptions),
  }
}
