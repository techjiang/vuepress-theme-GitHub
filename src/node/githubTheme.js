import { getDirname, path } from 'vuepress/utils'
import { collidesWith, resolvePostsDir } from './utils/collectPosts.js'
import { createBlogPages } from './utils/createBlogPages.js'
import { defineBlogData } from './utils/defineBlogData.js'
import { inlineComponentBodyPlugin } from './utils/inlineComponentBody.js'
import { assignDefaultLocaleOptions } from './utils/resolveLocaleOptions.js'
import { resolveThemePlugins } from './utils/resolveThemePlugins.js'

const __dirname = getDirname(import.meta.url)

/**
 * Report two locales that were pointed at the same posts folder.
 *
 * The theme cannot tell a deliberate shared folder from a typo, and both are
 * plausible, so this is a warning rather than an error. It is worth surfacing
 * because the symptom is confusing: the two listings show each other's posts
 * and every tag gets an archive in a language it does not belong to.
 *
 * @param {Record<string, any>} localeOptions resolved locale options
 */
const warnAboutCollidingPostsDirs = (localeOptions) => {
  const folders = Object.entries(localeOptions.locales ?? {})
    .filter(([, options]) => options.blog && options.blog !== false)
    .map(([localePath, options]) => [
      localePath,
      resolvePostsDir(options.blog.postsDir ?? 'posts', localePath),
    ])

  for (let i = 0; i < folders.length; i += 1) {
    for (let j = i + 1; j < folders.length; j += 1) {
      if (!collidesWith(folders[i][1], folders[j][1])) continue

      console.warn(
        `[vuepress-theme-github] locales "${folders[i][0]}" and "${folders[j][0]}" both read posts from "${folders[i][1]}". ` +
          'Their listings and tag archives will contain each other\'s posts. ' +
          'Point `blog.postsDir` at a different folder, or drop the option for one of them.',
      )
    }
  }
}

/**
 * Generate the blog presentation pages, as a plugin.
 *
 * Wrapped in a plugin rather than called from the theme's own `onInitialized`
 * so it runs *before* the plugins that snapshot `app.pages` — see the comment
 * where it is registered.
 *
 * @param {Record<string, any>} localeOptions resolved locale options
 */
const blogPagesPlugin = (localeOptions) => ({
  name: 'vuepress-theme-github:blog-pages',

  onInitialized: async (app) => {
    // Every locale with a blog enabled generates its own listing, tag pages and
    // archives; the root locale is the one that also defines the client payload,
    // because that payload is shared by all locales.
    for (const options of Object.values(localeOptions.locales)) {
      await createBlogPages(app, options)
    }
  },
})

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

    /**
     * Render the *body* of a container component as markdown.
     *
     * A component written into markdown is handed to Vue as one opaque block,
     * so its body reached the browser as the author typed it — `` `code` `` and
     * `**bold**` showed up literally inside every `WNote` and `WCard`. The rule
     * below rewrites the body at build time, which fixes every existing usage
     * without shipping a markdown renderer to the client.
     */
    extendsMarkdown: (md) => {
      md.use(inlineComponentBodyPlugin)
    },

    extendsPage: (page) => {
      page.data.filePathRelative = page.filePathRelative
      page.routeMeta.title = page.title
    },

    onInitialized: () => {
      warnAboutCollidingPostsDirs(localeOptions)
    },

    define: (app) => defineBlogData(app, localeOptions),

    plugins: [
      // The generated blog pages have to exist before any plugin that snapshots
      // `app.pages` in its own `onInitialized` runs. `@vuepress/plugin-seo`,
      // `-sitemap` and `-feed` all do exactly that, and VuePress calls the hooks
      // in plugin registration order — with the theme object itself registered
      // *after* its own `plugins`, generating the pages from the theme's
      // `onInitialized` meant those three had already taken their snapshot. The
      // symptom is silent: `/blog/`, every tag page and the archives were
      // missing their OGP / JSON-LD tags and every feed item.
      //
      // Registering the generation as the first plugin puts it at the front of
      // the queue, so the snapshotting plugins see the same page list the theme
      // does. Nothing else about the ordering changes.
      blogPagesPlugin(localeOptions),
      ...resolveThemePlugins(localeOptions),
    ],
  }
}
