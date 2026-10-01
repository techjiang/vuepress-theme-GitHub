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
  toggleSidebar: 'Toggle sidebar',
  sidebarLabel: '',
  tocTitle: 'On this page',
  pageNavPrev: 'Previous',
  pageNavNext: 'Next',
  siteNavLabel: 'Site navigation',
  pageNavLabel: 'Page navigation',
  openRepoLabel: 'Open {host} repository',
  authorLabel: 'Author',
  author: null,
  tags: 'Tags',
  skipToContent: 'Skip to content',
  archiveMonths: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  noDatedPosts: 'No dated posts yet.',
  paginationLabel: 'Pagination',
  relatedPosts: {
    title: 'Related posts',
    limit: 3,
    tagWeight: 2,
  },
  breadcrumbLabel: 'Breadcrumb',
  codeBlockLabel: 'Copy code',
  codeBlockCopied: 'Copied',
  headingAnchorCopied: 'Link copied',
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
    // `:minutes` and `:words` are replaced with the numbers of the post.
    readingTime: ':minutes min read',
    words: ':words words',
    sticky: 'Pinned',
    toc: 'On this page',
    // Article lead: the summary block above a post's body. `false` (or a
    // frontmatter `lead: false`) removes it.
    lead: {
      label: 'Summary',
      // Shown when the post has no `excerpt` — the block is then just the
      // metadata line, and this is what tells the reader what it is.
      meta: ':minutes min read · :words words',
    },
    // Filter bar of a listing. `:count` is replaced with the number of matches.
    filter: {
      label: 'Filter posts',
      search: 'Search posts',
      searchPlaceholder: 'Search title, excerpt or tag',
      tags: 'Tags',
      stickyOnly: 'Pinned only',
      clear: 'Clear filters',
      // Shown after filtering. `:count` is the number of matching posts.
      resultCount: ':count post(s)',
      empty: 'No post matches the current filters.',
    },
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
  // Feature switches that would otherwise mean forking the theme: each one
  // removes both the markup and the work behind it.
  progressBar: true,
  numbered: true,
  codeBlockLanguage: true,
  headingAnchor: true,
  drawerTrapFocus: true,


  blog: {
    postsDir: 'posts',
    postsPath: '/blog/',
    tagsPath: '/blog/tags/',
    archivesPath: '/blog/archives/',
    perPage: 12,
    pagination: true,
  },

  // `false` removes the block from every article, `{ title, limit, tagWeight }`
  // tunes it. The default object is what the component reads for its labels.
  relatedPosts: { ...DEFAULT_LOCALE_DATA.relatedPosts },

  footer: null,
  locales: {},
}

/** Heading levels are 1-6; anything else is not a depth. */
const clampDepth = (value) => {
  const depth = Number(value ?? DEFAULT_LOCALE_OPTIONS.sidebarDepth)
  if (!Number.isFinite(depth)) return DEFAULT_LOCALE_OPTIONS.sidebarDepth
  return Math.min(6, Math.max(1, Math.trunc(depth)))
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
      // Guard the two numbers the layout indexes with: a bad value here would
      // only show up as a broken table of contents or an empty listing at
      // render time.
      sidebarDepth: clampDepth(value?.sidebarDepth),
      blog: { ...blog, perPage: Math.max(1, Number(blog.perPage ?? 12) || 1) },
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
