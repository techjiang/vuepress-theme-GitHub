/**
 * Unit tests for the theme's pure helpers.
 *
 * These cover the classes of bug that stay invisible in a build log: links
 * normalised into URLs that do not exist, helpers that only happen to work for
 * ASCII input, and locale handling that silently mixes two languages together.
 * Run with `npm test`.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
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
import { buildHeaderTree } from '../src/client/utils/buildHeaderTree.js'
import { numberHeaders } from '../src/client/utils/numberHeaders.js'
import { resolveHref } from '../src/client/utils/resolveHref.js'
import {
  isActiveItem,
  normalizeRoutePath,
  resolveSidebarItems,
} from '../src/client/utils/resolveSidebarItems.js'
import { resolvePageNav } from '../src/client/utils/resolvePageNav.js'
import { resolveEditLink } from '../src/client/utils/resolveEditLink.js'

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

  eq(estimateReadingTime(page('<p>one two three</p>')), 1)
  eq(estimateReadingTime(page('')), 0)
  // 400 English words → 2 minutes at 200 wpm.
  eq(estimateReadingTime(page(`<p>${'word '.repeat(400)}</p>`)), 2)
  // CJK is counted per character, not per space delimited word.
  ok(estimateReadingTime(page(`<p>${'中文'.repeat(500)}</p>`)) >= 2)
  // Markup is not counted as text.
  eq(estimateReadingTime(page('<a href="https://example.com/a-b-c-d-e-f">x</a>')), 1)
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

for (const [name, fn] of cases) {
  try {
    fn()
    passed += 1
    console.log(`ok   ${name}`)
  } catch (error) {
    console.error(`FAIL ${name}\n     ${error.message}`)
    process.exitCode = 1
  }
}

console.log(`\n${passed}/${cases.length} tests passed`)
