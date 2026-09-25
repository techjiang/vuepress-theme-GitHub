/**
 * Unit tests for the theme's pure helpers.
 *
 * These cover the two classes of bug that are invisible in a build log: links
 * normalised into URLs that do not exist, and helpers that only happen to work
 * for ASCII input. Run with `npm test`.
 */
import assert from 'node:assert/strict'
import { slugify } from '../src/node/utils/slugify.js'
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

test('resolveHref keeps markdown and directory links routing correctly', () => {
  eq(resolveHref('/guide/a.md'), '/guide/a.html')
  eq(resolveHref('/guide'), '/guide/')
  eq(resolveHref('/guide/a.md#x'), '/guide/a.html#x')
  eq(resolveHref('/guide/?q=1'), '/guide/?q=1')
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
