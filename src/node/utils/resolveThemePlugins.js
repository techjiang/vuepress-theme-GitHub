import { isPlainObject } from 'vuepress/shared'
import { collectPosts, isPostPage, resolvePostsDir, toTimestamp } from './collectPosts.js'
import { assignTagSlugs } from './slugify.js'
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
 * `<lastmod>` for a page, with a fallback for the pages the theme generates.
 *
 * `@vuepress/plugin-sitemap` defaults to `page.data.git.updatedTime`, which only
 * exists for a page backed by a file: `@vuepress/plugin-git` bails out when
 * `filePathRelative` is `null`, so every generated blog page — the index, each
 * tag listing, the archives, the pagination — shipped **without a `<lastmod>`
 * at all**. Those are precisely the URLs whose content changes whenever a post
 * is added, edited or retagged, so the one signal a crawler uses to decide
 * whether to re-fetch them was always missing.
 *
 * A generated listing has no commit of its own, but it does have a well defined
 * modification time: the newest post it aggregates. `/blog/` changes when a new
 * post appears, `/blog/tags/x/` when a post with that tag does, and so on. The
 * date of that post is therefore used as the page's `<lastmod>`, which is both
 * stable between builds (unlike the build time) and actually meaningful.
 *
 * A page that has no date of its own and aggregates nothing dated falls back to
 * an empty string, which is what the plugin already does — no worse than before.
 *
 * @param {Record<string, any>} localeOptions resolved locale options
 * @returns {(page: import('vuepress').Page, app: import('vuepress').App) => string}
 */
export const sitemapModifyTime = (localeOptions) => {
  // Built once per app: the getter runs for every page and `collectPosts`
  // walks the whole page list, so doing it inside the getter would turn an
  // O(pages) pass into O(pages squared).
  const cache = new WeakMap()

  const entriesOf = (app) => {
    if (cache.has(app)) return cache.get(app)

    const byLocale = new Map()
    buildEntries(localeOptions, app, byLocale)
    cache.set(app, byLocale)

    return byLocale
  }

  return (page, app) => {
    const git = page.data?.git ?? {}
    const gitTime = git.updatedTime ?? git.createdTime
    if (gitTime) return new Date(gitTime).toISOString()

    const entry = entriesOf(app).get(page.pathLocale ?? '/')
    if (!entry) return ''

    const newest = newestPostFor(page.path, entry)
    return newest ? new Date(newest).toISOString() : ''
  }
}

/**
 * Collect the posts of every locale with a blog, for `sitemapModifyTime`.
 *
 * @param {Record<string, any>} localeOptions
 * @param {import('vuepress').App} app
 * @param {Map<string, any>} byLocale
 */
const buildEntries = (localeOptions, app, byLocale) => {
  for (const [localePath, options] of Object.entries(localeOptions.locales ?? {})) {
    if (!options.blog || options.blog === false) continue

    const blog = options.blog
    const posts = collectPosts(app, {
      ...blog,
      postsDir: resolvePostsDir(blog.postsDir ?? 'posts', localePath),
    })

    byLocale.set(localePath, {
      posts,
      // The slug map of the locale, so a tag listing can find its own posts by
      // the same rule the folder name was derived from.
      tagSlugs: assignTagSlugs([...new Set(posts.flatMap((post) => post.tags))]),
      postsPath: `${String(blog.postsPath ?? '/blog/').replace(/\/$/u, '')}/`,
      tagsPath: `${String(blog.tagsPath ?? '/blog/tags/').replace(/\/$/u, '')}/`,
      archivesPath: `${String(blog.archivesPath ?? '/blog/archives/').replace(/\/$/u, '')}/`,
    })
  }
}

/**
 * Timestamp of the newest post a generated listing aggregates, or `0`.
 *
 * The listing routes are derived from the same options `createBlogPages` used,
 * so the two agree on what `/blog/tags/x/` means. A paginated listing
 * (`/blog/page/2/`) and a tag listing both report the newest post of the whole
 * set they belong to, because that is what would change the page — a new post
 * shifts posts across pagination boundaries too.
 *
 * @param {string} path route of the page
 * @param {{ posts: any[], tagSlugs: Map<string, string>, postsPath: string, tagsPath: string, archivesPath: string }} entry
 */
export const newestPostFor = (path, entry) => {
  const { posts, tagSlugs, postsPath, tagsPath, archivesPath } = entry

  const dates = (list) => list.reduce((newest, post) => Math.max(newest, post.date ?? 0), 0)

  if (path === postsPath || path.startsWith(`${postsPath}page/`)) return dates(posts)
  if (path === archivesPath) return dates(posts)

  if (path === tagsPath || path.startsWith(tagsPath)) {
    const slug = path
      .slice(tagsPath.length)
      .replace(/page\/\d+\/?$/u, '')
      .replace(/\/$/u, '')
    if (!slug) return dates(posts)

    return dates(posts.filter((post) => post.tags.some((tag) => tagSlugs.get(tag) === slug)))
  }

  // A post itself: its own date, so an edited article is re-crawled.
  const post = posts.find((candidate) => candidate.path === path)
  return post ? post.date ?? 0 : 0
}

/**
 * Directories `@vuepress/plugin-catalog` must not turn into a directory index.
 *
 * The plugin walks every page path, strips one segment at a time, and creates a
 * catalog page for each ancestor folder it does not already find. Two of those
 * ancestors belong to the theme:
 *
 * - the posts folder, whose listing is the blog index;
 * - `<blog>/page/`, which only exists as the parent of `<blog>/page/2/`. The
 *   theme generates those pagination routes as *pages*, and the plugin then
 *   sees the intermediate folder as a missing directory index and creates a
 *   real `/blog/page/` route. Nothing links to it, it never was intended, and
 *   it still reached the sitemap and the search index — a crawlable dead end
 *   that a search box would offer as a result.
 *
 * Both spellings are excluded per locale, because a locale may move its blog
 * (`blog.postsPath`) and its posts (`blog.postsDir`).
 *
 * @param {Record<string, any>} localeOptions resolved locale options
 * @param {unknown} explicit the caller's own `exclude` entries
 * @returns {(string | RegExp)[]}
 */
/** Escape a string used as a literal inside a `RegExp` source. */
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')

export const catalogExclude = (localeOptions, explicit) => {
  const exclude = (Array.isArray(explicit) ? explicit : []).flatMap((value) =>
    value === false ? [] : [value],
  )

  for (const [localePath, options] of Object.entries(localeOptions.locales ?? {})) {
    const blog = options.blog
    if (!blog || blog === false) continue

    // `postsDir` is relative to the locale folder (`posts` under `/zh/` means
    // `zh/posts/`), so it is resolved the same way `collectPosts` resolves it.
    const dir = resolvePostsDir(blog.postsDir ?? 'posts', localePath)
    exclude.push(new RegExp(`^/${dir}/?$`, 'u'))

    // The intermediate folder of the pagination routes. A paginated listing
    // page 2 lives at `<listing>/page/2/`, so the parent `<listing>/page/` looks
    // like a missing directory index to the plugin — the same phantom route the
    // plain index used to get, one segment deeper. It is created for both the
    // blog index (`<postsPath>page/`) and every tag listing
    // (`<tagsPath><slug>/page/`).
    //
    // Both `postsPath` and `tagsPath` are already site absolute routes
    // (`/zh/blog/`), so the locale must not be prefixed again.
    if (blog.pagination !== false) {
      for (const base of [blog.postsPath ?? '/blog/', blog.tagsPath ?? '/blog/tags/']) {
        const path = `/${String(base).replace(/^\//u, '').replace(/\/$/u, '')}/`
        // `[^/]+` is one tag slug: `/blog/tags/<slug>/page/`.
        exclude.push(
          base === (blog.tagsPath ?? '/blog/tags/')
            ? new RegExp(`^${escapeRegExp(path)}[^/]+/page/?$`, 'u')
            : new RegExp(`^${escapeRegExp(path)}page/?$`, 'u'),
        )
      }
    }
  }

  return exclude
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
    const { exclude: catalogExcludeOption, locales: catalogLocales, ...catalog } =
      asOptions(themePlugins.catalog)

    plugins.push(
      catalogPlugin({
        level: 2,
        index: true,
        frontmatter: () => ({ index: false }),
        ...catalog,
        // Merged, not spread last: the theme's own exclusions have to survive a
        // caller that passes `exclude`. See `catalogExclude` for why the blog
        // folders are in there.
        exclude: catalogExclude(localeOptions, catalogExcludeOption),
        locales: {
          '/': { title: 'Catalog', empty: 'No pages found' },
          '/zh/': { title: '目录', empty: '没有找到页面' },
          ...catalogLocales,
        },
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
        // A landing page has no markdown title — it is a `home: true` frontmatter
        // block whose heading is `hero.name`. The plugin reads `page.title`, gets
        // nothing, and skips `og:title` entirely, so every shared link to the
        // site root previewed without a title. The fallback follows the same
        // order the `<title>` tag uses: frontmatter title, hero name, site title.
        ogp: (ogp, page, app) => ({
          ...ogp,
          'og:title': ogp['og:title'] || page.title || page.frontmatter?.hero?.name || app.siteData.title,
        }),
        ...asOptions(themePlugins.seo),
      }),
    )
  }

  if (themePlugins.sitemap !== false && hostname) {
    const sitemap = asOptions(themePlugins.sitemap)

    plugins.push(
      sitemapPlugin({
        hostname,
        ...sitemap,
        // Only defaulted, never forced: a site that supplies its own
        // `modifyTimeGetter` keeps it, and gets the theme's fallback for the
        // generated blog pages out of the way.
        modifyTimeGetter: sitemap.modifyTimeGetter ?? sitemapModifyTime(localeOptions),
      }),
    )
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
