import { isPlainObject } from 'vuepress/shared'
import { isPostPage, resolvePostsDir, toTimestamp } from './collectPosts.js'
import { activeHeaderLinksPlugin } from '@vuepress/plugin-active-header-links'
import { autoFrontmatterPlugin } from '@vuepress/plugin-auto-frontmatter'
import { catalogPlugin } from '@vuepress/plugin-catalog'
import { copyCodePlugin } from '@vuepress/plugin-copy-code'
import { feedPlugin } from '@vuepress/plugin-feed'
import { gitPlugin } from '@vuepress/plugin-git'
import { linksCheckPlugin } from '@vuepress/plugin-links-check'
import { mediumZoomPlugin } from '@vuepress/plugin-medium-zoom'
import { nprogressPlugin } from '@vuepress/plugin-nprogress'
import { prismjsPlugin } from '@vuepress/plugin-prismjs'
import { seoPlugin } from '@vuepress/plugin-seo'
import { shikiPlugin } from '@vuepress/plugin-shiki'
import { sitemapPlugin } from '@vuepress/plugin-sitemap'
import { slimsearchPlugin } from '@vuepress/plugin-slimsearch'
import { themeDataPlugin } from '@vuepress/plugin-theme-data'

const asOptions = (value) => (isPlainObject(value) ? value : {})

/**
 * Feed options per locale.
 *
 * `@vuepress/plugin-feed` treats `locales` as an *overlay*: an entry only
 * carries the formats it turns on, and anything missing is not inherited from
 * the top level. A site that turns RSS on for the whole site and then declares
 * `locales: { '/zh/': { … } }` for the shell therefore ends up with an English
 * feed and no Chinese one. Spreading the site-wide options into every locale
 * keeps the two in step, and the caller's own locale options still win.
 *
 * @param {Record<string, any>} localeOptions resolved locale options
 * @param {Record<string, any> | undefined} feed `themePlugins.feed`
 */
export const feedLocales = (localeOptions, feed) => {
  const configured = isPlainObject(feed) ? { ...feed } : {}
  const explicit = configured.locales

  delete configured.locales

  // Only the format switches belong here. The plugin resolves each entry's
  // `hostname` itself — it applies the site-wide value *after* spreading the
  // locale entry — so an entry that repeats the formats but not the hostname is
  // correct, and adding one would just go stale if the two ever diverge. What
  // must hold is that an entry exists for every locale the site declares: the
  // plugin iterates its own `locales` table, and a missing entry is a locale
  // whose feed is never written, silently.
  return Object.fromEntries(
    Object.keys(localeOptions.locales ?? {}).map((localePath) => [
      localePath,
      { ...configured, ...explicit?.[localePath] },
    ]),
  )
}

/**
 * Posts folder of the locale a page belongs to.
 *
 * The feed filter runs per page, and `blog.postsDir` is resolved against the
 * locale folder, so the same option means `posts/` at the top level and
 * `zh/posts/` under `/zh/`.
 *
 * @param {Record<string, any>} localeOptions resolved locale options
 * @param {import('vuepress').Page} page
 */
const postsDirOf = (localeOptions, page) => {
  const localePath = page.pathLocale ?? '/'
  const options = localeOptions.locales?.[localePath] ?? localeOptions
  const blog = options.blog

  if (!blog) return null

  return resolvePostsDir(blog.postsDir ?? 'posts', localePath)
}

/**
 * Search UI strings per locale.
 *
 * Only the two keys the theme documents are forwarded, and only for the locales
 * the site actually declares — the plugin merges the rest from its own defaults,
 * so an untouched locale keeps a complete table.
 *
 * @param {Record<string, any>} localeOptions resolved locale options
 * @param {boolean | Record<string, any>} search `search` / `themePlugins.search`
 */
const searchLocales = (localeOptions, search) => {
  const explicit = isPlainObject(search) ? search.locales : undefined

  return Object.fromEntries(
    Object.entries(localeOptions.locales ?? {}).map(([localePath, options]) => [
      localePath,
      {
        ...(options.searchPlaceholder ? { placeholder: options.searchPlaceholder } : {}),
        ...(options.searchEmpty ? { emptyResult: options.searchEmpty } : {}),
        ...explicit?.[localePath],
      },
    ]),
  )
}

/**
 * Which highlighter the theme registers — exactly one, never both.
 *
 * The two conditions used to overlap on the default configuration: with neither
 * option set, `prismjs !== false` was true *and* `shiki !== false` was true, so
 * both plugins were registered and both processed the same fences. Which one won
 * was a race — the theme's own documentation site got shiki's markup while a
 * fresh consumer site got prismjs's — and the losing plugin still stamped its
 * own attributes on the block. It also moved where the `language-*` class ended
 * up, which is what the language badge reads.
 *
 * Shiki is the default: it ships a light/dark theme pair that matches the Primer
 * tokens. Prismjs is the opt-in for a site that would rather not ship the
 * grammars, chosen either by asking for it (`prismjs` set, `shiki` left alone)
 * or by turning shiki off.
 *
 * @param {Record<string, any>} themePlugins
 * @returns {'shiki' | 'prismjs'}
 */
export const highlighterOf = (themePlugins = {}) => {
  // Both off is a supported configuration — a site that wants the bare renderer
  // and no highlighting at all.
  if (themePlugins.shiki === false && themePlugins.prismjs === false) return 'none'
  if (themePlugins.shiki === false) return 'prismjs'
  if (themePlugins.prismjs !== undefined && themePlugins.prismjs !== false) return 'prismjs'
  return 'shiki'
}

/**
 * Copy-code labels per locale.
 *
 * The copy button belongs to `@vuepress/plugin-copy-code`, so its two labels are
 * that plugin's `locales` option, not markup the theme renders. Feeding
 * `codeBlockLabel` / `codeBlockCopied` through here is what keeps those two
 * documented theme options live: when the theme still drew its own button they
 * were read from the component, and dropping the button without this would have
 * turned them into settings that do nothing.
 *
 * @param {Record<string, any>} localeOptions resolved locale options
 * @param {boolean | Record<string, any>} copyCode `themePlugins.copyCode`
 */
export const copyCodeLocales = (localeOptions, copyCode) => {
  const explicit = isPlainObject(copyCode) ? copyCode.locales : undefined

  return Object.fromEntries(
    Object.entries(localeOptions.locales ?? {}).map(([localePath, options]) => [
      localePath,
      {
        ...(options.codeBlockLabel ? { copy: options.codeBlockLabel } : {}),
        ...(options.codeBlockCopied ? { copied: options.codeBlockCopied } : {}),
        ...explicit?.[localePath],
      },
    ]),
  )
}

/**
 * Assemble the plugin list of the theme.
 *
 * The theme ships its own markup, so the plugins here only cover behaviour that
 * is awkward to re-implement: search indexing, git metadata, code
 * highlighting, SEO and so on.
 *
 * @param {Record<string, any>} localeOptions
 */
export const resolveThemePlugins = ({ hostname, themePlugins = {}, ...localeOptions }) => {
  const search = themePlugins.slimsearch ?? themePlugins.search ?? localeOptions.search ?? true

  // `themePlugins.backToTop` was the switch of the *plugin* that used to render
  // a second button. The theme now owns the only one, so the flag is forwarded
  // to the option the layout reads — a site that turned the plugin off keeps
  // the button off, and nothing silently changes meaning.
  if (themePlugins.backToTop === false) {
    localeOptions.backToTop = false
  }

  const plugins = []

  if (themePlugins.activeHeaderLinks !== false) {
    plugins.push(
      activeHeaderLinksPlugin({
        headerLinkSelector: '.github-toc-link',
        headerAnchorSelector: '.header-anchor',
        delay: 100,
        offset: 0,
        ...asOptions(themePlugins.activeHeaderLinks),
      }),
    )
  }

  if (themePlugins.autoFrontmatter !== false) {
    plugins.push(
      autoFrontmatterPlugin(
        themePlugins.autoFrontmatter ?? {
          // Derive `date` for posts from the git commit time so the blog can be
          // sorted without the author maintaining a date by hand. Explicit
          // frontmatter still wins.
          filter: '**/*.md',
          handle: (data) => {
            if (data.date === undefined && data.gitCreatedTime) {
              data.date = data.gitCreatedTime
            }
            return data
          },
        },
      ),
    )
  }

  // No `@vuepress/plugin-back-to-top`: the theme ships its own button
  // (`GithubBackToTop`), and enabling both put *two* controls for the same
  // action on every page, on top of each other. The plugin's button is not
  // styled by this theme, so it rendered as a bare arrow behind the real one.
  // `themePlugins.backToTop` is still honoured — as the switch of the theme's
  // own button, forward to the client through the locale options.

  if (themePlugins.catalog !== false) {
    const postsDir = localeOptions.blog?.postsDir ?? 'posts'

    plugins.push(
      catalogPlugin({
        level: 2,
        index: true,
        frontmatter: () => ({ index: false }),
        // A directory index for the posts folder would compete with the blog
        // listing, so it is excluded by default.
        exclude: [new RegExp(`^/${postsDir}/?$`, 'u')],
        locales: {
          '/': { title: 'Catalog', empty: 'No pages found' },
          '/zh/': { title: '目录', empty: '没有找到页面' },
        },
        ...asOptions(themePlugins.catalog),
      }),
    )
  }

  if (themePlugins.copyCode !== false) {
    plugins.push(
      copyCodePlugin({
        ...asOptions(themePlugins.copyCode),
        // Spread last so the merged table wins over a caller passing a bare
        // `locales` object: their per-locale overrides are already folded in.
        locales: copyCodeLocales(localeOptions, themePlugins.copyCode),
      }),
    )
  }

  if (themePlugins.feed !== false && hostname) {
    plugins.push(
      feedPlugin({
        hostname,
        // The plugin ships every format *off* and waits to be asked for one, so
        // a site that only set `hostname` — which the docs promise "enables SEO,
        // sitemap and RSS" — silently got no feed file at all and no
        // `<link rel="alternate">` either. RSS is the format a reader expects to
        // find, and the other two stay off until asked for.
        rss: true,
        ...asOptions(themePlugins.feed),
        // The plugin's own default is "every page that is not the landing page",
        // which on a documentation site means the entire guide tree arrives in
        // the subscriber's reader, ordered by last commit. A feed advertised next
        // to a blog should carry the blog, so the filter is the theme's own
        // definition of a post (`blog: false` / `home: true` still opt out) and
        // the order is the one the listing uses: sticky, then date descending.
        filter: (page) => isPostPage(page, postsDirOf(localeOptions, page)),
        // A post's `excerpt` is the summary the listing shows, reduced to plain
        // text on the Node side (see `collectPosts`). Reusing it keeps the feed
        // and the site from describing the same article differently; a post
        // without one falls back to the plugin's own first-N-characters text.
        getter: {
          excerpt: (page) => page.frontmatter?.excerpt ?? undefined,
        },
        sorter: (a, b) =>
          (b.frontmatter?.sticky ? 1 : 0) - (a.frontmatter?.sticky ? 1 : 0) ||
          toTimestamp(b.frontmatter?.date ?? b.data?.git?.createdTime) -
            toTimestamp(a.frontmatter?.date ?? a.data?.git?.createdTime),
        locales: feedLocales(localeOptions, themePlugins.feed),
      }),
    )
  }

  if (themePlugins.git !== false) {
    plugins.push(
      gitPlugin({
        createdTime: true,
        updatedTime: localeOptions.lastUpdated !== false,
        contributors: localeOptions.contributors !== false,
        ...asOptions(themePlugins.git),
      }),
    )
  }

  if (themePlugins.linksCheck !== false) {
    plugins.push(linksCheckPlugin(asOptions(themePlugins.linksCheck)))
  }

  if (themePlugins.mediumZoom !== false) {
    plugins.push(
      mediumZoomPlugin({
        selector: '.github-markdown-body > img, .github-markdown-body :not(a) > img',
        delay: 200,
        ...asOptions(themePlugins.mediumZoom),
      }),
    )
  }

  if (themePlugins.nprogress !== false) {
    plugins.push(nprogressPlugin())
  }

  // Exactly one highlighter, never both.
  //
  // The two conditions used to overlap on the default configuration: with
  // neither option set, `prismjs !== false` was true *and* `shiki !== false` was
  // true, so both plugins were registered and both processed the same fences.
  // Which one won was a race — the theme's own documentation site got shiki's
  // markup, a fresh consumer site got prismjs's — and the losing plugin still
  // stamped its own attributes on the block.
  //
  const highlighter = highlighterOf(themePlugins)

  if (highlighter === 'prismjs') {
    plugins.push(prismjsPlugin(asOptions(themePlugins.prismjs)))
  } else if (highlighter === 'shiki') {
    plugins.push(
      shikiPlugin({
        themes: { light: 'github-light', dark: 'github-dark' },
        ...asOptions(themePlugins.shiki),
      }),
    )
  }

  if (themePlugins.seo !== false && hostname) {
    plugins.push(
      seoPlugin({
        hostname,
        // The `author` option is documented as "declare once, reuse everywhere",
        // and the SEO plugin wants the same information for its `og:*` and
        // JSON-LD output. Passing the name through is what keeps a page's
        // structured data from disagreeing with the byline the reader sees.
        ...(localeOptions.author?.name ? { author: localeOptions.author.name } : {}),
        // A page reachable at two URLs (with and without the trailing slash, or
        // through a mirror) is otherwise indexed twice. The canonical URL is the
        // deployed one, which is exactly what `hostname` names.
        canonical: (page) => `${String(hostname).replace(/\/$/u, '')}${page.path}`,
        ...asOptions(themePlugins.seo),
      }),
    )
  }

  if (themePlugins.sitemap !== false && hostname) {
    plugins.push(sitemapPlugin({ hostname, ...asOptions(themePlugins.sitemap) }))
  }

  if (search !== false) {
    plugins.push(
      slimsearchPlugin({
        indexContent: true,
        suggestion: true,
        ...asOptions(search),
        // The theme's own `searchPlaceholder` / `searchEmpty` were documented as
        // options and shipped in the default locale data, but nothing ever read
        // them: the plugin has its own locale table and quietly kept its English
        // defaults (`Search`, `No results found`) no matter what the site said.
        // Forwarding them is what makes the documented keys real; an explicit
        // `search.locales` entry still wins.
        locales: searchLocales(localeOptions, search),
      }),
    )
  }

  plugins.push(themeDataPlugin({ themeData: localeOptions }))

  return plugins
}
