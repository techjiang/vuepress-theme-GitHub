const DEFAULT_LOCALE_OPTIONS = {
  navbar: [],
  sidebar: false,
  sidebarDepth: 2,
  logo: null,
  repo: null,

  editLink: true,
  editLinkText: 'Edit this page',
  editLinkPattern: null,

  lastUpdated: true,
  contributors: true,

  docsDir: 'docs',
  docsBranch: 'main',

  notFound: ['There is nothing here.', 'How did we get here?'],
  backToTop: true,
}

/**
 * Fill locale level defaults in place.
 *
 * Only locale level keys are copied into `locales`, so the result stays
 * serializable — `locales` and `themePlugins` must not leak into it, or the
 * theme data would reference itself.
 *
 * @param {import('../types.js').GithubThemeOptions} options
 */
export const assignDefaultLocaleOptions = (options) => {
  const { locales = {}, themePlugins, hostname, ...rootOptions } = options

  options.locales = {
    ...locales,
    // Top level options double as the root locale, with the dedicated root
    // entry taking precedence when present.
    '/': { ...DEFAULT_LOCALE_OPTIONS, ...rootOptions, ...locales['/'] },
  }

  for (const [path, localeOptions] of Object.entries(locales)) {
    if (path === '/') continue
    options.locales[path] = { ...DEFAULT_LOCALE_OPTIONS, ...localeOptions }
  }

  return options
}
