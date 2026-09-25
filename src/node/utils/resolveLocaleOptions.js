export const DEFAULT_LOCALE_DATA = {
  selectLanguageName: 'English',
  selectLanguageText: 'Languages',
  selectLanguageAriaLabel: 'Select language',
  editLinkText: 'Edit this page',
  lastUpdatedText: 'Last Updated',
  contributorsText: 'Contributors',
  notFound: ['There is nothing here.', 'How did we get here?'],
  backToTop: 'Back to top',
  search: 'Search',
  searchPlaceholder: 'Search',
  searchEmpty: 'No results found',
  toggleColorMode: 'Toggle color mode',
  blog: {
    title: 'Blog',
    intro: '',
    posts: 'Posts',
    tags: 'Tags',
    archives: 'Archives',
    allTags: 'All tags',
    taggedWith: 'Tagged with',
    noPosts: 'No posts yet.',
    readMore: 'Read more',
    publishedAt: 'Published at',
    backToBlog: 'Back to blog',
    prevPage: 'Newer posts',
    nextPage: 'Older posts',
    toc: 'On this page',
  },
}

const DEFAULT_LOCALE_OPTIONS = {
  navbar: [],
  sidebar: false,
  sidebarDepth: 2,
  logo: null,
  logoDark: null,
  repo: null,

  editLink: true,
  editLinkText: undefined,
  editLinkPattern: null,

  lastUpdated: true,
  contributors: true,

  docsDir: 'docs',
  docsBranch: 'main',

  notFound: undefined,
  backToTop: true,
  toggleColorMode: true,
  search: true,

  home: '/',

  blog: {
    postsDir: 'posts',
    postsPath: '/blog/',
    tagsPath: '/blog/tags/',
    archivesPath: '/blog/archives/',
    perPage: 12,
    pagination: true,
  },

  footer: null,
  locales: {},
}

/**
 * Fill in locale level defaults.
 *
 * Top level options double as the root locale; the dedicated `/` entry takes
 * precedence over them.
 *
 * @param {import('../types.js').GithubThemeLocaleOptions} options
 */
export const assignDefaultLocaleOptions = (options = {}) => {
  const { locales = {}, ...rootOptions } = options

  const withDefaults = (value) => {
    const blog = { ...DEFAULT_LOCALE_OPTIONS.blog, ...value?.blog }
    return {
      ...DEFAULT_LOCALE_OPTIONS,
      ...DEFAULT_LOCALE_DATA,
      ...value,
      blog,
    }
  }

  options.locales = {
    ...locales,
    '/': withDefaults({ ...rootOptions, ...locales['/'] }),
  }

  for (const [path, localeOptions] of Object.entries(locales)) {
    if (path === '/') continue
    options.locales[path] = withDefaults(localeOptions)
  }

  return options
}
