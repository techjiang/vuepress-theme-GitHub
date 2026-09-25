/**
 * @typedef {Object} GithubThemeLocaleOptions
 * @property {import('vuepress').NavbarConfig} [navbar] Navbar links.
 * @property {import('vuepress').SidebarConfig} [sidebar] Sidebar config.
 * @property {number} [sidebarDepth] Max heading depth shown in the sidebar.
 * @property {string | null} [logo] Path to the logo shown in the navbar.
 * @property {string | null} [repo] Repository URL, used by the repo link and edit link.
 * @property {boolean} [editLink] Whether to show the "Edit this page" link.
 * @property {string} [editLinkText] Label of the edit link.
 * @property {string | null} [editLinkPattern] Pattern resolving the edit link href.
 * @property {boolean} [lastUpdated] Whether to show the last updated time.
 * @property {boolean} [contributors] Whether to show the contributors.
 * @property {string} [docsDir] Directory of docs inside the repository.
 * @property {string} [docsBranch] Branch the docs live on.
 * @property {string[]} [notFound] Lines shown on the 404 page.
 * @property {boolean} [backToTop] Whether to show the back-to-top button.
 *
 * @typedef {GithubThemeLocaleOptions & {
 *   hostname?: string,
 *   locales?: Record<string, GithubThemeLocaleOptions>,
 *   themePlugins?: GithubThemePlugins,
 * }} GithubThemeOptions
 *
 * @typedef {Object} GithubThemePlugins
 * @property {boolean | object} [activeHeaderLinks]
 * @property {boolean | object} [backToTop]
 * @property {boolean | object} [copyCode]
 * @property {boolean | object} [git]
 * @property {boolean | object} [linksCheck]
 * @property {boolean | object} [mediumZoom]
 * @property {boolean | object} [nprogress]
 * @property {boolean | object} [prismjs]
 * @property {import('@vuepress/plugin-shiki').ShikiPluginOptions | boolean} [shiki]
 * @property {boolean | object} [seo]
 * @property {boolean | object} [sitemap]
 */

export {}
