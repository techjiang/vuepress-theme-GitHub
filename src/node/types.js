/**
 * @typedef {Object} GithubLocaleData
 * @property {string} selectLanguageName
 * @property {string} selectLanguageText
 * @property {string} selectLanguageAriaLabel
 * @property {string} editLinkText
 * @property {string} lastUpdatedText
 * @property {string} contributorsText
 * @property {string[]} notFound
 * @property {string} backToTop
 * @property {string} search
 * @property {string} searchPlaceholder
 * @property {string} searchEmpty
 * @property {string} toggleSidebar
 * @property {string} sidebarLabel
 * @property {string} tocTitle
 * @property {string} pageNavPrev
 * @property {string} pageNavNext
 * @property {string} skipToContent
 * @property {string} siteNavLabel
 * @property {string} pageNavLabel
 * @property {string} openRepoLabel `Open {host} repository`
 */

/**
 * @typedef {Object} GithubThemeLocaleOptions
 * @property {import('vuepress').NavbarConfig} [navbar]
 * @property {import('vuepress').SidebarConfig} [sidebar]
 * @property {import('vuepress').SidebarArrayOptions} [sidebarExtra]
 * @property {number} [sidebarDepth]
 * @property {string | null} [logo]
 * @property {string | null} [logoDark]
 * @property {string | null} [repo]
 * @property {boolean} [editLink]
 * @property {string} [editLinkText]
 * @property {string | null} [editLinkPattern]
 * @property {boolean} [lastUpdated]
 * @property {boolean} [contributors]
 * @property {string} [docsDir]
 * @property {string} [docsBranch]
 * @property {string[]} [notFound]
 * @property {boolean} [backToTop]
 * @property {boolean} [toggleColorMode]
 * @property {string} [home]
 * @property {Object} [blog]
 * @property {string} [blog.postsDir]
 * @property {string} [blog.postsPath]
 * @property {string} [blog.tagsPath]
 * @property {string} [blog.archivesPath]
 * @property {number} [blog.perPage]
 * @property {boolean} [blog.pagination]
 * @property {string | false} [blog.title]
 * @property {string} [blog.intro]
 * @property {Object} [homeFrontmatter]
 * @property {Object} [footer]
 * @property {Object} [locales]
 * @property {boolean} [search]
 * @property {string} [sidebarLabel] accessible name of the sidebar landmark
 * @property {Object} [blog]
 * @property {string} [blog.readingTime] `:minutes min read`
 */

/**
 * @typedef {Object} SidebarExtraItem
 * @property {string} text
 * @property {string} [link]
 * @property {string} [icon]
 * @property {SidebarExtraItem[]} [children]
 */

export {}
