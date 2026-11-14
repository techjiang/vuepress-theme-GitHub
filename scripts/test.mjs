/**
 * Unit tests for the theme's pure helpers.
 *
 * These cover the classes of bug that stay invisible in a build log: links
 * normalised into URLs that do not exist, helpers that only happen to work for
 * ASCII input, and locale handling that silently mixes two languages together.
 * Run with `npm test`.
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { slugify } from '../src/node/utils/slugify.js'
import {
  collidesWith,
  estimateReadingTime,
  isPostPage,
  normalizeSticky,
  resolvePostsDir,
  toTimestamp,
} from '../src/node/utils/collectPosts.js'
import { localeOf, resolveTagPath } from '../src/client/utils/localeOf.js'
import { relatedScore } from '../src/client/utils/relatedPosts.js'
import {
  countTags,
  filterPosts,
  matchesQuery,
  normalizeForSearch,
  splitQuery,
} from '../src/client/utils/filterPosts.js'
import {
  catalogExclude,
  copyCodeLocales,
  feedLocales,
  highlighterOf,
  newestPostFor,
} from '../src/node/utils/resolveThemePlugins.js'
import { blogDescription } from '../src/node/utils/createBlogPages.js'
import { buildHeaderTree } from '../src/client/utils/buildHeaderTree.js'
import { numberHeaders } from '../src/client/utils/numberHeaders.js'
import { resolveHref } from '../src/client/utils/resolveHref.js'
import {
  isActiveItem,
  normalizeRoutePath,
  resolveSidebarItems,
} from '../src/client/utils/resolveSidebarItems.js'
import { resolveBlogPostNav } from '../src/client/utils/resolveBlogPostNav.js'
import { resolvePageNav } from '../src/client/utils/resolvePageNav.js'
import { resolveEditLink } from '../src/client/utils/resolveEditLink.js'
import { resolveAuthorLinks } from '../src/client/utils/resolveAuthorLinks.js'
import {
  dedentBody,
  INLINE_BODY_COMPONENTS,
  inlineComponentBodyPlugin,
} from '../src/node/utils/inlineComponentBody.js'

let passed = 0
const cases = []

const test = (name, fn) => cases.push([name, fn])
const eq = (actual, expected, message) =>
  assert.deepStrictEqual(actual, expected, message)
const ok = (value, message) => assert.ok(value, message)

test('resolveHref keeps markdown and directory links routing correctly', () => {
  eq(resolveHref('/guide/a.md'), '/guide/a.html')
  eq(resolveHref('/guide'), '/guide/')
  eq(resolveHref('/guide/'), '/guide/')
  eq(resolveHref('/guide/a.md#x'), '/guide/a.html#x')
  eq(resolveHref('/guide/?q=1'), '/guide/?q=1')
  eq(resolveHref('/guide?q=1'), '/guide/?q=1')
  // An explicit extension is a file and keeps it.
  eq(resolveHref('/guide/a.html'), '/guide/a.html')
})

test('resolveHref maps README and index onto the directory route', () => {
  // `/guide/README.md` is served at `/guide/`; guessing `/guide/README.html`
  // links to a page the build never created.
  eq(resolveHref('/guide/README.md'), '/guide/')
  eq(resolveHref('/guide/index.md'), '/guide/')
  eq(resolveHref('/README.md'), '/')
  eq(resolveHref('/guide/README.md#install'), '/guide/#install')
})

test('resolveHref leaves anchors, queries and external links alone', () => {
  eq(resolveHref('#faq'), '#faq')
  eq(resolveHref('#'), '#')
  eq(resolveHref('?q=1'), '?q=1')
  eq(resolveHref('page#faq'), 'page#faq')
  eq(resolveHref('https://example.com/a'), 'https://example.com/a')
  eq(resolveHref('mailto:a@b.c'), 'mailto:a@b.c')
  eq(resolveHref('//cdn.example.com/a.js'), '//cdn.example.com/a.js')
})

test('resolveHref prefixes non-root locales without doubling them', () => {
  eq(resolveHref('/guide/', '/zh/'), '/zh/guide/')
  eq(resolveHref('/', '/zh/'), '/zh/')
  eq(resolveHref('/zh/guide/', '/zh/'), '/zh/guide/')
})

test('resolveEditLink builds a link per host and bails out otherwise', () => {
  const page = { filePathRelative: 'guide/a.md' }
  eq(
    resolveEditLink(
      { repo: 'https://github.com/a/b', docsBranch: 'main', docsDir: 'docs' },
      page,
    ),
    'https://github.com/a/b/edit/main/docs/guide/a.md',
  )
  eq(
    resolveEditLink(
      { repo: 'https://cnb.cool/a/b', docsBranch: 'main', docsDir: 'docs' },
      page,
    ),
    'https://cnb.cool/a/b/-/blob/main/docs/guide/a.md',
  )
  eq(resolveEditLink({ repo: 'https://example.com/a/b' }, page), null)
  eq(resolveEditLink({}, page), null)
})

test('normalizeRoutePath and isActiveItem agree on directory indexes', () => {
  eq(normalizeRoutePath('/guide/index.html'), '/guide')
  eq(normalizeRoutePath('/guide/README.md'), '/guide')
  eq(isActiveItem('/guide/', '/guide/a.html'), true)
  eq(isActiveItem('/guide/a.html', '/guide/b.html'), false)
  // `/` must not swallow every route.
  eq(isActiveItem('/', '/guide/'), false)
})

test('resolvePageNav follows the sidebar and skips disabled entries', () => {
  const sidebarItems = [
    { text: 'A', link: '/a.html' },
    { text: 'B', link: '/b.html', disabled: true },
    { text: 'C', link: '/c.html' },
  ]
  eq(resolvePageNav({ sidebarItems, routePath: '/a.html' }).next.link, '/c.html')
  eq(resolvePageNav({ sidebarItems, routePath: '/c.html' }).next, null)
  eq(resolvePageNav({ sidebarItems, routePath: '/a.html' }).prev, null)
})

test('resolveSidebarItems picks the longest matching prefix', () => {
  const themeLocaleData = {
    sidebar: { '/': [{ text: 'Root', link: '/' }], '/guide/': [{ text: 'G', link: '/guide/' }] },
  }
  eq(resolveSidebarItems({}, themeLocaleData, '/guide/a.html')[0].text, 'G')
  eq(resolveSidebarItems({}, {}, '/x.html'), [])
  eq(resolveSidebarItems({ sidebar: ['/guide/README.md'] }, {}, '/x.html')[0].text, 'Guide')
})

test('slugify produces slugs VuePress keeps verbatim', () => {
  // VuePress resolves a page path with
  // `encodeURI(path.split('/').map(sanitizeFileName).join('/'))`. A slug that
  // changes under that transform points the link at a folder that never exists.
  const survives = (tag) => {
    const slug = slugify(tag)
    return encodeURI(slug.split('/').map((s) => s.replace(/[%+]/gu, '_')).join('/')) === slug
  }

  for (const tag of ['design', 'Multi Word Tag', 'C++', '中文标签', 'Ünïcode', '!!!']) {
    const slug = slugify(tag)
    assert.match(slug, /^[a-z0-9-]+$/u, `slug for ${tag} must be url safe, got ${slug}`)
    assert.ok(survives(tag), `slug for ${tag} must survive path resolution, got ${slug}`)
  }

  // Different tags must not collapse onto the same archive.
  eq(slugify('C++') === slugify('c'), false)
  // The same tag always maps to the same slug.
  eq(slugify('Multi Word Tag'), slugify('multi word tag'))
})

test('localeOf keeps a nested locale apart from the root', () => {
  const localePaths = ['/', '/zh/']

  // Both paths start with `/`, so a plain `startsWith` would call the root post
  // Chinese and put it in both listings.
  eq(localeOf('/posts/a.html', localePaths), '/')
  eq(localeOf('/zh/posts/a.html', localePaths), '/zh/')
  eq(localeOf('/blog/', localePaths), '/')
  eq(localeOf('/zh/blog/', localePaths), '/zh/')
  // Longer prefixes win, so `/zh/` is not swallowed by `/`.
  eq(localeOf('/zh/', localePaths), '/zh/')
  eq(localeOf('/posts/a.html', ['/']), '/')
})

test('resolvePostsDir is relative to the locale folder', () => {
  // `postsDir: 'posts'` under `/zh/` means `zh/posts/`, which is the file path
  // VuePress reports for those pages.
  eq(resolvePostsDir('posts', '/'), 'posts')
  eq(resolvePostsDir('posts', '/zh/'), 'zh/posts')
  eq(resolvePostsDir('blog', '/zh/'), 'zh/blog')
})

test('isPostPage accepts posts, rejects generated and opted out pages', () => {
  ok(isPostPage({ filePathRelative: 'posts/a.md', frontmatter: {} }, 'posts'))
  ok(isPostPage({ filePathRelative: 'posts/a.md', frontmatter: { tags: ['x'] } }, 'posts'))

  // An explicit opt out.
  eq(isPostPage({ filePathRelative: 'posts/a.md', frontmatter: { blog: false } }, 'posts'), false)
  // A landing page that happens to live under the posts folder.
  eq(isPostPage({ filePathRelative: 'posts/a.md', frontmatter: { home: true } }, 'posts'), false)
  // A page this theme generated: without this a rebuild would collect its own
  // generated listings as posts.
  eq(isPostPage({ filePathRelative: 'posts/a.md', frontmatter: { blogView: 'blog' } }, 'posts'), false)
  // Outside the posts folder.
  eq(isPostPage({ filePathRelative: 'guide/a.md', frontmatter: {} }, 'posts'), false)
  eq(isPostPage({ filePathRelative: null, frontmatter: {} }, 'posts'), false)
})

test('post metadata is normalised before it reaches the client', () => {
  // Dates become numeric timestamps so client and server sort identically.
  eq(toTimestamp('2026-01-12'), Date.UTC(2026, 0, 12))
  eq(typeof toTimestamp('2026-01-12'), 'number')
  eq(toTimestamp(undefined), 0)
  eq(toTimestamp('not a date'), 0)
  eq(toTimestamp(''), 0)

  // Sticky is coerced to a number so the comparator stays a subtraction.
  eq(normalizeSticky(true), 1)
  eq(normalizeSticky(3), 3)
  eq(normalizeSticky('3'), 3)
  eq(normalizeSticky(false), 0)
  eq(normalizeSticky(undefined), 0)
  eq(normalizeSticky('yes'), 0)
})

test('a tag archive link follows the locale it is rendered in', () => {
  // The root locale keeps `/blog/tags/`, the nested one moves to `/zh/blog/tags/`.
  // A post listed *inside* `/zh/` used to build its tag links from the root
  // options (`/blog/tags/shared/`), which either 404s or leaks into the other
  // language's archive.
  eq(resolveTagPath('/blog/tags/', 'shared', '/'), '/blog/tags/shared/')
  eq(resolveTagPath('/blog/tags', 'shared', '/'), '/blog/tags/shared/')
  eq(resolveTagPath('/zh/blog/tags/', 'shared', '/zh/'), '/zh/blog/tags/shared/')

  // `tagsPath` without a locale prefix still gets one, so a locale that only
  // moved its tags path cannot link outside itself.
  eq(resolveTagPath('/blog/tags/', 'shared', '/zh/'), '/zh/blog/tags/shared/')
  // The default applies when a locale sets nothing.
  eq(resolveTagPath(undefined, 'shared', '/'), '/blog/tags/shared/')
})

test('postsDir collisions between locales are detected', () => {
  // `/` reads `posts`, `/zh/` reads `zh/posts`: distinct, which is the intent.
  eq(collidesWith('posts', 'zh/posts'), false)
  // Two locales pointed at the same folder list each other's posts.
  eq(collidesWith('zh/posts', '/zh/posts/'), true)
  eq(collidesWith('', 'posts'), false)
})

test('reading time counts prose and never reports zero minutes of text', () => {
  const page = (content) => ({ contentRendered: content })
  const minutes = (content) => estimateReadingTime(page(content)).minutes
  const words = (content) => estimateReadingTime(page(content)).words

  eq(minutes('<p>one two three</p>'), 1)
  eq(minutes(''), 0)
  // 400 English words → 2 minutes at 200 wpm.
  eq(minutes(`<p>${'word '.repeat(400)}</p>`), 2)
  // CJK is counted per character, not per space delimited word.
  ok(minutes(`<p>${'中文'.repeat(500)}</p>`) >= 2)
  // Markup is not counted as text.
  eq(minutes('<a href="https://example.com/a-b-c-d-e-f">x</a>'), 1)

  // The count is what the card shows next to the estimate, so it has to come
  // from the same pass rather than counting markup.
  eq(words('<p>one two three</p>'), 3)
  // Tag names and attribute values are not words, and neither is the value of a
  // query string an entity was decoded into.
  eq(words('<p>one</p><p class="two three four">five</p>'), 2)
  eq(words('<a href="/search?q=a&amp;b=two">link</a>'), 1)
  // A decorative `&nbsp;` is a space, not a word called "nbsp".
  eq(words('<p>a&nbsp;b</p>'), 2)
  // An entity in text is one character, and the ampersand it decodes to is a
  // separator rather than a letter, so `a & b` stays two words.
  eq(words('<p>a &amp; b</p>'), 2)
  eq(words("<p>fish &amp; chips &amp; peas</p>"), 3)
  // An empty page has no words, so the estimate stays at zero minutes.
  eq(words(''), 0)
})

test('the table of contents nests by document order, not by absolute level', () => {
  const tree = buildHeaderTree([
    { level: 2, slug: 'a', title: 'A' },
    { level: 3, slug: 'a1', title: 'A1' },
    { level: 4, slug: 'a11', title: 'A11' },
    { level: 2, slug: 'b', title: 'B' },
  ])

  eq(tree.length, 2)
  eq(tree[0].children.length, 1)
  eq(tree[0].children[0].children[0].slug, 'a11')
  eq(tree[1].slug, 'b')

  // A document that starts at `h3` still nests instead of breaking the walk.
  const deep = buildHeaderTree([
    { level: 3, slug: 'x', title: 'X' },
    { level: 4, slug: 'y', title: 'Y' },
  ])
  eq(deep.length, 1)
  eq(deep[0].children[0].slug, 'y')

  eq(buildHeaderTree([]), [])
})

test('heading numbers are derived from the outline, never written by hand', () => {
  const headers = [
    { level: 2, slug: 'a', title: 'A' },
    { level: 3, slug: 'a1', title: 'A1' },
    { level: 3, slug: 'a2', title: 'A2' },
    { level: 2, slug: 'b', title: 'B' },
    { level: 3, slug: 'b1', title: 'B1' },
  ]

  eq(
    numberHeaders(headers).map((header) => header.number),
    // The first heading has nothing to nest under, so it stays unnumbered —
    // the same shape GitHub produces.
    ['', '1.1', '1.2', '', '2.1'],
  )

  // A heading that already carries a number is left alone rather than doubled.
  eq(numberHeaders([{ level: 2, slug: 'a', title: 'A' }, { level: 3, slug: 'b', title: '1. Setup' }])[1].number, '')

  // Markup inside the title does not confuse the check.
  eq(numberHeaders([{ level: 2, slug: 'a', title: 'A' }, { level: 3, slug: 'b', title: '<code>1.x</code> Setup' }])[1].number, '')

  // Deep levels are bullets in the table, not numbered.
  const deep = numberHeaders([
    { level: 2, slug: 'a', title: 'A' },
    { level: 3, slug: 'b', title: 'B' },
    { level: 4, slug: 'c', title: 'C' },
  ])
  eq(deep[2].number, '')
  eq(numberHeaders([]), [])
})

test('the published tarball ships every file the install scripts need', () => {
  // The `files` allowlist decides what a consumer downloads. A script that
  // `postinstall` / `build` runs but that is *not* in the list produces a
  // package that fails to install — the error only shows up outside the repo,
  // on a fresh consumer, which is exactly where nobody looks during release.
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const allowed = manifest.files ?? []
  const covers = (file) =>
    allowed.some((entry) => file === entry || file.startsWith(entry.replace(/\/*$/u, '/')))

  // Only `postinstall` runs inside a *consumer's* install — `build` is a
  // repo-local script, so its helpers are not expected to ship.
  const commands = [manifest.scripts?.postinstall].filter(Boolean)
  const referenced = commands
    .flatMap((command) => [...command.matchAll(/scripts\/[\w.-]+\.mjs/gu)].map((match) => match[0]))
    .filter((file, index, all) => all.indexOf(file) === index)

  ok(referenced.length > 0, 'expected postinstall to reference something under scripts/')
  for (const file of referenced) {
    ok(covers(file), `${file} runs on install/build but is not listed in package.json "files"`)
  }
})

test('the entry points the manifest advertises exist in the source tree', () => {
  // `types` pointed at `lib/node/index.d.ts` while no such file was ever written,
  // so a TypeScript consumer got "could not find a declaration file" for a package
  // that claimed to ship types. `lib/` is a copy of `src/`, so checking `src/` is
  // checking the published layout.
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const entry = (target) => new URL(`../src/${target.replace(/^\.\/lib\//u, '')}`, import.meta.url)

  ok(existsSync(entry(manifest.main)), `main points nowhere: ${manifest.main}`)
  ok(existsSync(entry(manifest.types)), `types points nowhere: ${manifest.types}`)
  for (const [name, target] of Object.entries(manifest.exports ?? {})) {
    if (target.includes('*') || !target.endsWith('.js') && !target.endsWith('.d.ts')) continue
    ok(existsSync(entry(target)), `exports["${name}"] points nowhere: ${target}`)
  }
})

test('author links keep only entries that can be rendered, and mark real URLs', () => {
  // The footer and `WAuthor` used to filter this list differently, so one
  // option rendered two ways depending on where it appeared.
  eq(
    resolveAuthorLinks([
      { name: '站点', link: 'https://docs.asoe.cn' },
      { name: 'QQ 群', link: '291974598' },
    ]),
    [
      { name: '站点', link: 'https://docs.asoe.cn', icon: '', isExternal: true },
      { name: 'QQ 群', link: '291974598', icon: '', isExternal: false },
    ],
  )

  // A group number is not a URL: turned into an `href` it is a link that goes
  // nowhere and copies out wrong.
  eq(resolveAuthorLinks([{ name: 'QQ', link: '291974598' }])[0].isExternal, false)
  eq(resolveAuthorLinks([{ name: 'x', link: 'mailto:a@b.c' }])[0].isExternal, false)
  eq(resolveAuthorLinks([{ name: 'x', link: '/relative' }])[0].isExternal, false)
  eq(resolveAuthorLinks([{ name: 'x', link: 'http://a.cn' }])[0].isExternal, true)

  // An entry with a link but no name still renders, named after its URL.
  eq(resolveAuthorLinks([{ link: 'https://a.cn' }])[0].name, 'https://a.cn')

  // Nonsense is dropped rather than rendered as an empty row.
  eq(resolveAuthorLinks([{}, null, { name: '' }]), [])
  eq(resolveAuthorLinks(undefined), [])
  eq(resolveAuthorLinks('not an array'), [])
})

test('a heading offset is read from the stylesheet, not recomputed', () => {
  // The scroll spy and the browser's own anchor scrolling have to agree on the
  // offset, or clicking an entry highlights the one above it. The component
  // reads `scroll-margin-top` from a rendered heading for exactly this reason,
  // and this pins the stylesheet half of the contract: the offset lives on the
  // headings, and `html` must not add a second one.
  const markdown = readFileSync(new URL('../src/client/styles/markdown.scss', import.meta.url), 'utf8')
  const base = readFileSync(new URL('../src/client/styles/base.scss', import.meta.url), 'utf8')

  const headingRule = markdown.slice(markdown.indexOf('h2,'))
  ok(
    /scroll-margin-top:\s*calc\(var\(--github-navbar-height\)/.test(headingRule),
    'headings must carry scroll-margin-top so an anchor lands below the navbar',
  )
  ok(
    !/scroll-padding-top/.test(base.replace(/\/\/[^\n]*/gu, '')),
    'html must not set scroll-padding-top: it adds to the heading scroll-margin-top and doubles the offset',
  )
})

test('scroll container ancestors never break the sticky navbar', () => {
  // Any element with `overflow-x: hidden | auto | scroll` becomes the scroll
  // container for its descendants, and a `position: sticky` navbar inside it
  // then sticks to *that* box instead of the viewport — it quietly scrolls away
  // with the page. Only `visible` and `clip` avoid this.
  //
  // The rule is checked on the elements that can actually contain the navbar:
  // the document roots and the layout shell. A short lived transition class on
  // an inner list (the sidebar collapse animation) is not one of them.
  const LAYOUT_SELECTORS = ['html', 'body', '.github-theme', '.github-theme-container']
  const CLIPPING = /overflow(-x|-y)?:\s*(hidden|auto|scroll)/u

  for (const file of ['base.scss', 'layout.scss']) {
    const source = readFileSync(new URL(`../src/client/styles/${file}`, import.meta.url), 'utf8')

    for (const rule of source.matchAll(/([^{}]+)\{([^{}]*)\}/gu)) {
      const [, rawSelector, body] = rule
      const selector = rawSelector.trim()
      const withoutComments = body.replace(/\/\/[^\n]*/gu, '')
      if (!CLIPPING.test(withoutComments)) continue
      if (!LAYOUT_SELECTORS.some((target) => selector.split(',').some((part) => part.trim() === target))) {
        continue
      }

      // The mobile drawer lock is intentional and reverted on close: the drawer
      // is a modal, so the page behind it is meant to be frozen.
      if (/github-drawer-open/u.test(selector)) continue

      ok(
        false,
        `${file}: "${selector}" clips its overflow, which turns it into a scroll container and breaks the sticky navbar`,
      )
    }
  }

  // And the positive half: the bare `html` / `body` rules must be `clip`, so a
  // stray wide child is still contained without the side effect. Comments are
  // stripped first — they mention `hidden` on purpose, explaining the bug.
  const base = readFileSync(new URL('../src/client/styles/base.scss', import.meta.url), 'utf8')
  const stripped = base.replace(/\/\/[^\n]*/gu, '')
  const rootRules = [...stripped.matchAll(/(?:^|\n)(html|body)\s*\{([^{}]*)\}/gu)].map((m) => m[2])

  ok(rootRules.length >= 2, 'expected the bare html and body rules in base.scss')
  for (const body of rootRules) {
    ok(
      /overflow-x:\s*clip/u.test(body),
      'the bare html and body rules must use `overflow-x: clip` so a wide child cannot break the sticky navbar',
    )
  }
})

test('the 404 view keeps the skip link contract of the main layout', () => {
  // The 404 page is rendered by its own layout, and it is the page a reader is
  // most likely to land on from a stale link. It had no skip link, no id on
  // `main`, and no heading at all — the outline started at a paragraph.
  const layout = readFileSync(new URL('../src/client/layouts/NotFound.vue', import.meta.url), 'utf8')
  ok(/github-skip-link/u.test(layout), 'the 404 layout must render the skip link')
  ok(/id="github-main-content"/u.test(layout), 'the 404 main landmark needs the skip link target id')

  const notFound = readFileSync(
    new URL('../src/client/components/GithubNotFound.vue', import.meta.url),
    'utf8',
  )
  ok(/<h1/u.test(notFound), 'the 404 view must have an h1: a page with no heading has no outline')
  ok(/aria-hidden="true"/u.test(notFound), 'the decorative 404 digits must be hidden from screen readers')
})

test('contributor avatars are named and never render as an empty anchor', () => {
  // The git plugin reports `{ name, username, email, commits }` — no `avatar`,
  // and an empty `username` on hosts that do not expose one. Reading those
  // fields directly rendered `<a title="">` with nothing inside, one invisible
  // tab stop per contributor.
  const meta = readFileSync(
    new URL('../src/client/components/GithubPageMeta.vue', import.meta.url),
    'utf8',
  )

  ok(/contributor\.name/u.test(meta), 'the contributor label must fall back to `name`')
  ok(!/contributor\.avatar \|\|/u.test(meta) || /contributor\.username/u.test(meta), 'avatar must be derived, not read raw')
  ok(!/<a[^>]*v-for="contributor/u.test(meta), 'a contributor with no profile URL is not an anchor')
})

test('a container component renders its body as markdown, not as source', async () => {
  // A component written into markdown used to reach the reader with its body
  // exactly as the author typed it: `` `code` `` and `**bold**` showed up
  // literally inside every note and card of the documentation.
  //
  // The fix runs at build time, in `markdown-it`, so this drives a real
  // renderer rather than asserting on a string transform alone.
  const { createMarkdown } = await import('@vuepress/markdown')
  const md = createMarkdown()
  md.use(inlineComponentBodyPlugin)
  const rendered = (source) => md.render(source)

  // Inline markup.
  const note = rendered('<WNote type="tip" title="t">\n  `code` and **bold**\n</WNote>')
  ok(/<code[^>]*>code<\/code>/u.test(note), `inline code not rendered: ${note}`)
  ok(note.includes('<strong>bold</strong>'), `bold not rendered: ${note}`)
  ok(!note.includes('`code`'), 'the source of an inline code span leaked through')

  // A list. `renderInline` would have flattened this to the literal "- a - b".
  const list = rendered('<WNote>\n  - first\n  - second\n</WNote>')
  ok(list.includes('<li>first</li>'), `a list body was not rendered: ${list}`)
  ok(list.includes('<li>second</li>'), `a list body lost its second item: ${list}`)

  // Two paragraphs. A blank line inside the body splits it across tokens, which
  // is why the rewrite has to happen before parsing — this is the case that a
  // token based implementation silently dropped.
  const twoParagraphs = rendered('<WNote>\n  first para.\n\n  second para.\n</WNote>')
  ok(twoParagraphs.includes('<p>first para.</p>'), `first paragraph lost: ${twoParagraphs}`)
  ok(twoParagraphs.includes('<p>second para.</p>'), `second paragraph lost: ${twoParagraphs}`)

  // Prose and a fence together, which is what the release notes look like.
  const mixed = rendered('<WNote>\n  prose with `code`:\n\n  ```\n  err\n  ```\n\n  after.\n</WNote>')
  ok(/<code[^>]*>code<\/code>/u.test(mixed), `prose before a fence was not rendered: ${mixed}`)
  ok(mixed.includes('<pre'), `a code fence in the body was not rendered: ${mixed}`)
  ok(mixed.includes('after.'), `the text after a fence was lost: ${mixed}`)

  // A link in a card body goes through the router as usual.
  const card = rendered('<WCard title="x" link="/guide/">\n见 [指南](/guide/)。\n</WCard>')
  ok(card.includes('/guide/'), `a link in a card body was not rendered: ${card}`)

  // A nested component stays a component — it is Vue's job, not markdown's.
  const nested = rendered('<WNote>\n  <WMark>x</WMark>\n</WNote>')
  ok(nested.includes('<WMark>'), `a nested component was mangled: ${nested}`)

  // Empty bodies, and components that are not listed, are left alone.
  eq(rendered('<WNote></WNote>').trim(), '<WNote></WNote>')
  const untouched = rendered('<WUnknown>\n  `not rendered`\n</WUnknown>')
  ok(untouched.includes('`not rendered`'), 'an unlisted component body was rewritten')

  // A component used inline, with no body block, still works.
  const inline = rendered('text before <WNote>`a`</WNote> after')
  ok(/<code[^>]*>a<\/code>/u.test(inline), `an inline component body was not rendered: ${inline}`)

  // Every component documented as taking markdown is listed.
  for (const name of ['WNote', 'WCard', 'WDetails', 'WStep']) {
    ok(INLINE_BODY_COMPONENTS.includes(name), `${name} must have its body rendered as markdown`)
  }
})

test('a component body keeps the indentation inside its code fence', () => {
  // Dedenting the body is layout cleanup. Applying it inside a fence would
  // silently reflow the code the author wrote, so those lines are skipped when
  // the common indent is worked out *and* when it is removed.
  const body = '\n  prose:\n\n  ```js\n  if (x) {\n    y()\n  }\n  ```\n'

  eq(
    dedentBody(body),
    '\nprose:\n\n```js\nif (x) {\n  y()\n}\n```\n',
    'the code inside a fence must keep its relative indentation',
  )

  // A one line fence, and one with no body indent at all.
  eq(dedentBody('plain'), 'plain')
  eq(dedentBody('\n    a\n    b\n'), '\na\nb\n')
})

test('related posts rank by shared tags and ignore the rest', () => {
  // Two shared tags beat one, whatever order the candidate lists them in.
  ok(
    relatedScore(['a', 'b'], ['b', 'a', 'c']) > relatedScore(['a'], ['a', 'c', 'd']),
    'a post sharing two tags must outrank one sharing a single tag',
  )

  eq(relatedScore(['a'], ['b', 'c']), 0, 'disjoint posts are not related at all')
  eq(relatedScore([], ['a']), 0, 'a post with no tags can never have a relative')
  eq(relatedScore(['a'], []), 0, 'a candidate with no tags is never related')

  // `tagWeight` scales the whole score, and an unusable value falls back rather
  // than producing `NaN` — a `NaN` comparator silently leaves the list unsorted.
  eq(relatedScore(['a'], ['a'], 5), 5)
  eq(relatedScore(['a'], ['a'], 0), 2, 'a zero weight must not erase the score')
  eq(relatedScore(['a'], ['a'], 'x'), 2, 'a non numeric weight must fall back')

  // A tag is compared by name, so case matters: `Shared` and `shared` are two
  // tags on purpose (that is also how the archives treat them).
  eq(relatedScore(['shared'], ['Shared']), 0)
})


test('a generated listing gets a description of its own', () => {
  // Every one of these pages used to fall back to the *site* description, so a
  // dozen URLs advertised the same sentence to a crawler.
  const tag = blogDescription('release', 'Blog')
  const archives = blogDescription('Archives', 'Blog')

  ok(tag !== archives, 'two listings must not share a description')
  eq(tag, 'release - Blog')

  // The index is titled after the blog itself, so appending it would read
  // `Blog - Blog`; its own intro is the only useful thing to add.
  eq(blogDescription('Blog', 'Blog', 'Notes on the theme.'), 'Blog - Notes on the theme.')
  eq(blogDescription('Blog', 'Blog'), 'Blog', 'no intro: the title alone, never `Blog - Blog`')
  eq(blogDescription('Blog', 'Blog', ''), 'Blog')
})



test('the feed table has an entry for every declared locale', () => {
  // `@vuepress/plugin-feed` iterates its own `locales` table to decide which
  // locales get a feed file, and it treats the table as an *overlay*: an entry
  // only carries the formats it turns on and inherits nothing from the top
  // level. A site that opens RSS for the whole site and then declares a locale
  // shell therefore ends up with a feed for the default locale and nothing for
  // the others — silently, because "no formats requested" is a normal state for
  // the plugin, not an error. This is a live bug: the theme's own documentation
  // site never saw it (it declares no extra locales) while the fixture did.
  const localeOptions = {
    locales: {
      '/': { title: 'A' },
      '/zh/': { title: 'B' },
    },
  }

  const entries = feedLocales(localeOptions, { rss: true })

  eq(Object.keys(entries).sort().join(','), '/,/zh/', 'one entry per declared locale')
  for (const [localePath, entry] of Object.entries(entries)) {
    eq(entry.rss, true, `${localePath} must inherit the site-wide formats`)
  }

  // An explicit per-locale switch is not overwritten by the site-wide default,
  // and a format nobody asked for stays off.
  const overridden = feedLocales(localeOptions, {
    atom: true,
    locales: { '/zh/': { atom: false, rss: true } },
  })
  eq(overridden['/zh/'].atom, false, 'an explicit per-locale switch wins')
  eq(overridden['/zh/'].rss, true)
  eq(overridden['/zh/'].json, undefined, 'a format nobody asked for stays off')

  // `locales` is not a format switch: copying it into the entries would make the
  // plugin look up `preservedElements` on an entry that is not a locale table.
  ok(!('locales' in entries['/']), 'the nested `locales` key must not be copied down')
})


test('exactly one code highlighter is registered', () => {
  // Both conditions used to be satisfied by the *default* configuration
  // (`prismjs !== false` and `shiki !== false`), so both plugins were pushed and
  // both processed the same fences. The winner was a race: the theme's own docs
  // site rendered shiki's markup, a fresh consumer site rendered prismjs's. It
  // also decides where the `language-*` class lands, which is what the language
  // badge reads.
  eq(highlighterOf({}), 'shiki', 'shiki is the default')
  eq(highlighterOf({ shiki: undefined }), 'shiki')
  eq(highlighterOf({ shiki: {} }), 'shiki', 'configuring shiki keeps shiki')
  eq(highlighterOf({ shiki: false }), 'prismjs', 'turning shiki off falls back to prismjs')
  eq(highlighterOf({ prismjs: {} }), 'prismjs', 'asking for prismjs gets prismjs')
  eq(highlighterOf({ prismjs: true }), 'prismjs')
  eq(highlighterOf({ shiki: false, prismjs: {} }), 'prismjs')
  // Asking for prismjs *and* turning shiki off is the documented way to be
  // explicit; the result must still be a single highlighter, not both.
  eq(highlighterOf({ prismjs: {}, shiki: false }), 'prismjs')
  // Turning both off is a supported configuration: the bare renderer, no
  // highlighting at all.
  eq(highlighterOf({ shiki: false, prismjs: false }), 'none')
})

test('the copy button labels are passed through to the plugin that renders it', () => {
  // The copy button belongs to `@vuepress/plugin-copy-code`, so its labels are
  // that plugin's `locales` option. The theme reads them from its own locale
  // data — `codeBlockLabel` / `codeBlockCopied` — and used to feed its own
  // button with them. When that button was removed (it duplicated the plugin's)
  // those two options had to keep working, or they would have become documented
  // settings that quietly change nothing.
  const localeOptions = {
    locales: {
      '/': { codeBlockLabel: 'Copy code', codeBlockCopied: 'Copied' },
      '/zh/': { codeBlockLabel: '复制代码', codeBlockCopied: '已复制' },
    },
  }

  const entries = copyCodeLocales(localeOptions, {})
  eq(Object.keys(entries).sort().join(','), '/,/zh/', 'one entry per declared locale')
  eq(entries['/'].copy, 'Copy code')
  eq(entries['/'].copied, 'Copied')
  eq(entries['/zh/'].copy, '复制代码', 'the Chinese label must reach the plugin')
  eq(entries['/zh/'].copied, '已复制')

  // A locale that localises only one of the two strings keeps the other one
  // unset rather than inheriting a stale English value from another entry.
  const partial = copyCodeLocales({ locales: { '/zh/': { codeBlockLabel: '复制' } } }, {})
  eq(partial['/zh/'].copy, '复制')
  eq(partial['/zh/'].copied, undefined)

  // An explicit `themePlugins.copyCode.locales` wins over the derived table.
  const explicit = copyCodeLocales(localeOptions, {
    locales: { '/zh/': { copy: '拷贝' } },
  })
  eq(explicit['/zh/'].copy, '拷贝', 'an explicit plugin locale wins')
  eq(explicit['/zh/'].copied, '已复制', 'the other key is still derived')
})

test('blog post navigation walks the listing order and stops at the ends', () => {
  const posts = [
    { path: '/posts/pinned.html', title: 'Pinned' },
    { path: '/posts/new.html', title: 'New' },
    { path: '/posts/old.html', title: 'Old' },
  ]

  // The list is already sorted by the listing (sticky first, then newest), so
  // the helper must not sort again — a second order is a second source of truth.
  const middle = resolveBlogPostNav('/posts/new.html', posts)
  eq(middle.isPost, true)
  eq(middle.prev, { text: 'Pinned', link: '/posts/pinned.html' })
  eq(middle.next, { text: 'Old', link: '/posts/old.html' })

  // The ends offer one neighbour, never a wrap around to the other end.
  eq(resolveBlogPostNav('/posts/pinned.html', posts).prev, null)
  eq(resolveBlogPostNav('/posts/pinned.html', posts).next?.link, '/posts/new.html')
  eq(resolveBlogPostNav('/posts/old.html', posts).next, null)
})

test('blog post navigation matches the route however it is spelled', () => {
  const posts = [
    { path: '/posts/a/', title: 'A' },
    { path: '/posts/b.html', title: 'B' },
  ]

  // A route, a route with a trailing slash and a `.html` route all point at the
  // same post. Comparison goes through `normalizeRoutePath`, or the current post
  // is never found and the navigation silently disappears.
  eq(resolveBlogPostNav('/posts/b.html', posts).prev?.link, '/posts/a/')
  eq(resolveBlogPostNav('/posts/b', posts).prev?.link, '/posts/a/')
  eq(resolveBlogPostNav('/posts/a', posts).next?.link, '/posts/b.html')
  eq(resolveBlogPostNav('/posts/a/', posts).prev, null)
})

test('blog post navigation is inert on a page that is not a post', () => {
  // A guide page has no match in the posts list, so `isPost` is `false` and the
  // sidebar driven navigation is left in charge — the two must not fight over
  // which links to render.
  const nav = resolveBlogPostNav('/guide/install.html', [{ path: '/posts/a.html', title: 'A' }])
  eq(nav.isPost, false)
  eq(nav.prev, null)
  eq(nav.next, null)

  // An empty payload (a site with no posts) must not throw.
  eq(resolveBlogPostNav('/posts/a.html', []).isPost, false)
})

test('the blog folders are kept out of the generated catalog', () => {
  // `@vuepress/plugin-catalog` walks every page path and creates a directory
  // index for each ancestor folder it does not already find. The theme's own
  // pagination routes are pages (`<blog>/page/2/`), so the *intermediate*
  // `<blog>/page/` folder looked like a missing directory index and a real
  // `/blog/page/` route appeared — linked from nowhere, but present in the
  // sitemap and in the search index.
  const localeOptions = {
    locales: {
      '/': { blog: { postsDir: 'posts', postsPath: '/blog/', pagination: true } },
      '/zh/': { blog: { postsDir: 'posts', postsPath: '/zh/blog/', pagination: true } },
    },
  }

  const patterns = catalogExclude(localeOptions, undefined)
  const matches = (path) => patterns.some((pattern) => new RegExp(pattern).test(path))

  ok(matches('/posts/'), 'the posts folder must not become a catalog')
  ok(matches('/blog/page/'), 'the pagination folder must not become a catalog')
  ok(!matches('/blog/'), 'the blog index is a real page, not a catalog')
  ok(!matches('/blog/tags/'), 'a generated listing is not a catalog either')

  // A locale that moves its blog gets its own two folders: `postsDir` is
  // resolved against the locale folder (`zh/posts/`), and `postsPath` is the
  // locale's own route.
  ok(matches('/zh/posts/'), 'the nested posts folder must be excluded too')
  ok(matches('/zh/blog/page/'), 'the nested pagination folder must be excluded too')

  // The caller's own entries survive, and `false` drops out instead of
  // becoming a pattern that matches the string "false".
  const merged = catalogExclude(localeOptions, ['/drafts/', false])
  ok(merged.includes('/drafts/'), 'an explicit exclusion is kept')
  ok(!merged.includes(false), '`false` must not reach the plugin as an entry')

  // Pagination off means `<blog>/page/` is never created, so it is not excluded
  // either — an exclusion for a folder that cannot exist is misleading.
  const noPagination = catalogExclude(
    { locales: { '/': { blog: { postsDir: 'posts', postsPath: '/blog/', pagination: false } } } },
    undefined,
  )
  ok(
    !noPagination.some((pattern) => new RegExp(pattern).test('/blog/page/')),
    'no exclusion is added for a folder pagination never creates',
  )
})

test('a generated listing takes its lastmod from the newest post it lists', () => {
  // The pages the theme generates have no file and no commit, so the sitemap
  // plugin's default getter (`page.data.git.updatedTime`) produced nothing:
  // every blog listing, tag page and archive shipped without a `<lastmod>`,
  // and those are exactly the URLs that change when a post is added.
  const entry = {
    posts: [
      { path: '/posts/a.html', date: 100, tags: ['vue'] },
      { path: '/posts/b.html', date: 300, tags: ['vue', 'C++'] },
      { path: '/posts/c.html', date: 200, tags: ['css'] },
    ],
    tagSlugs: new Map([
      ['vue', 'vue'],
      ['C++', 'c-2ead0510'],
      ['css', 'css'],
    ]),
    postsPath: '/blog/',
    tagsPath: '/blog/tags/',
    archivesPath: '/blog/archives/',
  }

  eq(newestPostFor('/blog/', entry), 300, 'the index follows the newest post')
  eq(newestPostFor('/blog/page/2/', entry), 300, 'pagination follows the whole set')
  eq(newestPostFor('/blog/archives/', entry), 300)

  // A tag listing follows its own posts, which is what makes the per-tag
  // `<lastmod>` values differ instead of all repeating the site-wide newest.
  eq(newestPostFor('/blog/tags/vue/', entry), 300)
  eq(newestPostFor('/blog/tags/css/', entry), 200)

  // The slug is the folder name, not the tag name: a tag whose slug is a hash
  // still resolves, which is the whole reason the map is passed in.
  eq(newestPostFor('/blog/tags/c-2ead0510/', entry), 300, 'a hashed tag slug resolves')
  eq(newestPostFor('/blog/tags/vue/page/2/', entry), 300, 'a paginated tag listing works')

  // Unknown routes fall back to the post's own date, then to 0.
  eq(newestPostFor('/posts/b.html', entry), 300, 'a post reports its own date')
  eq(newestPostFor('/guide/', entry), 0, 'a page outside the blog has no fallback')
  eq(newestPostFor('/blog/tags/nope/', entry), 0, 'a tag with no posts has no date')
})

test('the search normalises case, diacritics and width', () => {
  // Three things a reader does not expect to matter, and all three used to:
  // exact byte matching on a hand written title is a filter nobody can use.
  eq(normalizeForSearch('VuePress'), 'vuepress', 'case is folded')
  eq(normalizeForSearch('Ünïcode'), 'unicode', 'diacritics are stripped')
  eq(normalizeForSearch('ｖｕｅ'), 'vue', 'full width forms are folded')
  eq(normalizeForSearch('  spaced  '), 'spaced', 'the result is trimmed')

  // Order matters: width folding runs first, so the base characters it produces
  // are decomposed and case folded like any other.
  eq(normalizeForSearch('ＵＥＢＥＲ'), 'ueber')
})

test('a query is a set of terms that all have to match', () => {
  eq(splitQuery('  vue  press '), ['vue', 'press'], 'terms are normalised and split')
  eq(splitQuery('   '), [], 'blank input has no terms')
  eq(splitQuery(''), [])

  const post = { title: 'VuePress 主题', excerpt: 'A GitHub style theme', tags: ['docs'] }

  ok(matchesQuery(post, ''), 'an empty query matches everything')
  ok(matchesQuery(post, 'vue'), 'a substring of the title matches')
  ok(matchesQuery(post, 'github'), 'the excerpt is searched too')
  ok(matchesQuery(post, 'DOCS'), 'tags are searched, and case insensitively')

  // Every term, not any: "vuepress style" both appear, "vuepress react" do not.
  ok(matchesQuery(post, 'vuepress style'), 'both terms appear')
  ok(!matchesQuery(post, 'vuepress react'), 'one missing term is enough to exclude')

  // A term is matched against the whole post, not against one field, so the
  // words do not have to sit next to each other.
  ok(matchesQuery(post, 'vuepress github'), 'terms may come from different fields')
})

test('the filter narrows without ever reordering, and tag chips are OR', () => {
  const posts = [
    { title: 'Alpha', date: 3, tags: ['shared', 'english'], sticky: 0 },
    { title: 'Beta', date: 2, tags: ['english'], sticky: 0 },
    { title: 'Gamma', date: 1, tags: ['shared'], sticky: 1 },
  ]

  const ids = (list) => list.map((post) => post.title)

  eq(ids(filterPosts(posts, {})), ['Alpha', 'Beta', 'Gamma'], 'no criteria keeps the order')
  eq(ids(filterPosts(posts, { query: 'a' })), ['Alpha', 'Beta', 'Gamma'])

  // The result is a subsequence of the input, never a re-sort. A filter that
  // reorders makes the reader's position jump on every keystroke.
  const narrowed = filterPosts(posts, { query: 'beta' })
  eq(ids(narrowed), ['Beta'])

  eq(ids(filterPosts(posts, { stickyOnly: true })), ['Gamma'], 'the pinned filter keeps only pinned posts')

  // Two tags widen the list: a post matches when it carries *either*.
  eq(
    ids(filterPosts(posts, { tags: ['english', 'shared'] })),
    ['Alpha', 'Beta', 'Gamma'],
    'tag filters must OR, not AND',
  )
  eq(ids(filterPosts(posts, { tags: ['english'] })), ['Alpha', 'Beta'])

  // Criteria combine, and the AND is between the *groups*.
  eq(ids(filterPosts(posts, { query: 'alpha', stickyOnly: true })), [])
  eq(ids(filterPosts(posts, { query: 'gamma', tags: ['shared'], stickyOnly: true })), ['Gamma'])
})

test('the tag chips are counted from the list being filtered', () => {
  const posts = [
    { tags: ['shared', 'english'] },
    { tags: ['english'] },
    { tags: ['shared'] },
  ]

  // Sorted by name so the chips do not move when a count changes.
  eq(countTags(posts), [
    { name: 'english', count: 2 },
    { name: 'shared', count: 2 },
  ])

  // A post without tags contributes nothing and does not throw.
  eq(countTags([{}, { tags: ['a'] }]), [{ name: 'a', count: 1 }])
  eq(countTags([]), [])
})

for (const [name, fn] of cases) {
  try {
    // Awaited: a case may need to boot a real markdown renderer, and a
    // floating promise would report success before the assertions ran.
    await fn()
    passed += 1
    console.log(`ok   ${name}`)
  } catch (error) {
    console.error(`FAIL ${name}\n     ${error.message}`)
    process.exitCode = 1
  }
}

console.log(`\n${passed}/${cases.length} tests passed`)
