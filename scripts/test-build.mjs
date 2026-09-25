/**
 * Integration test: build the fixture site and assert the generated output.
 *
 * The unit tests cover the helpers; this covers the wiring between them — the
 * class of bug that only shows up as a page that was generated under the wrong
 * locale, or a link that points at a route nobody created.
 *
 * Run with `npm run test:build`.
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = resolve(root, 'test/i18n/docs')
const dist = resolve(source, '.vuepress/dist')

let passed = 0
const failures = []

const test = (name, fn) => {
  try {
    fn()
    passed += 1
    console.log(`ok   ${name}`)
  } catch (error) {
    failures.push(name)
    console.error(`FAIL ${name}\n     ${error.message}`)
    process.exitCode = 1
  }
}

console.log('building the fixture site...')
const output = execFileSync('npx', ['vuepress', 'build', 'test/i18n/docs'], {
  cwd: root,
  encoding: 'utf8',
})
console.log(output.split('\n').filter((line) => line.trim()).slice(-1)[0])

const page = (route) => {
  const file = resolve(dist, `${route.replace(/^\//u, '')}index.html`)
  assert.ok(existsSync(file) || existsSync(file.replace(/index\.html$/u, '.html')), `missing page: ${route}`)
  return readFileSync(existsSync(file) ? file : file.replace(/index\.html$/u, '.html'), 'utf8')
}

const pageExists = (route) =>
  existsSync(resolve(dist, `${route.replace(/^\//u, '')}`)) ||
  existsSync(resolve(dist, `${route.replace(/^\//u, '').replace(/\/$/u, '')}.html`))

const postTitles = (html) =>
  [...html.matchAll(/class="github-post-title"[^>]*>\s*([^<]*?)\s*</gu)].map((m) => m[1])

const links = (html) =>
  [...new Set([...html.matchAll(/href="(\/[^"]*)"/gu)].map((m) => m[1]))].filter(
    (href) => !href.startsWith('/assets/'),
  )

const allHtml = () => {
  const files = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = resolve(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name.endsWith('.html')) files.push(full)
    }
  }
  walk(dist)
  return files
}

test('the build renders every expected route', () => {
  for (const route of [
    '/',
    '/guide/',
    '/blog/',
    '/blog/page/2/',
    '/blog/tags/',
    '/blog/archives/',
    '/zh/',
    '/zh/guide/',
    '/zh/blog/',
    '/zh/blog/tags/',
    '/zh/blog/archives/',
  ]) {
    assert.ok(pageExists(route), `missing route: ${route}`)
  }
})

test('the root listing shows only the root posts', () => {
  // `/zh/posts/one.html` also starts with `/`, so locale filtering is what keeps
  // it out of the English listing.
  const titles = postTitles(page('/blog/'))
  assert.deepEqual(titles, ['English gamma', 'English beta'])
  assert.ok(!titles.some((title) => title.includes('中文')), `leaked a Chinese post: ${titles}`)
})

test('the nested locale keeps its own posts and its own blog routes', () => {
  const titles = postTitles(page('/zh/blog/'))
  assert.deepEqual(titles, ['中文文章二', '中文文章一'])
  assert.ok(!titles.some((title) => title.startsWith('English')), `leaked an English post: ${titles}`)
})

test('each locale gets its own tag archives', () => {
  // `shared` exists in both locales, `english`/`C++`/`中文标签` in one each.
  assert.ok(pageExists('/blog/tags/english/'))
  assert.ok(pageExists('/blog/tags/shared/'))
  assert.ok(!pageExists('/blog/tags/c-2ead0510/'), 'the root locale generated a C++ archive')

  assert.ok(pageExists('/zh/blog/tags/shared/'))
  assert.ok(pageExists('/zh/blog/tags/c-2ead0510/'), 'the C++ tag lost its archive')
  assert.ok(pageExists('/zh/blog/tags/tag-c42f0ba0/'), 'the non-ASCII tag lost its archive')
  assert.ok(!pageExists('/zh/blog/tags/english/'), 'the Chinese locale generated an English archive')
})

test('every tag archive lists exactly the posts that carry the tag', () => {
  assert.deepEqual(postTitles(page('/blog/tags/shared/')), ['English gamma', 'English alpha'])
  assert.deepEqual(postTitles(page('/zh/blog/tags/shared/')), ['中文文章一'])
  assert.deepEqual(postTitles(page('/zh/blog/tags/c-2ead0510/')), ['中文文章二'])
})

test('tag archive links resolve to pages the build actually created', () => {
  for (const route of ['/blog/tags/', '/zh/blog/tags/']) {
    for (const href of links(page(route))) {
      if (!href.includes('/tags/')) continue
      assert.ok(pageExists(href), `${route} links to a missing tag page: ${href}`)
    }
  }
})

test('pagination links stay inside their own locale', () => {
  assert.ok(links(page('/blog/')).includes('/blog/page/2/'))
  // The Chinese locale has two posts and a page size of two, so one page only.
  assert.ok(!links(page('/zh/blog/')).some((href) => href.includes('/zh/blog/page/')))
})

test('the archives group posts by year without inventing a 1970 section', () => {
  const html = page('/blog/archives/')
  assert.match(html, /2026/u)
  assert.ok(!html.includes('1970'), 'an undated post produced a 1970 archive section')
})

test('every internal link in the site points at a generated route', () => {
  const missing = new Set()

  for (const file of allHtml()) {
    const html = readFileSync(file, 'utf8')
    // `href` only: `RouterLink` renders the route it was given, so this catches
    // a helper that normalises a link into a path nobody created.
    for (const href of links(html)) {
      // Anchors, queries and files (assets, sitemap) are not routes.
      if (href.includes('#') || href.includes('?') || /\.[a-z0-9]+$/u.test(href)) continue
      if (!pageExists(href)) missing.add(`${file.replace(dist, '')} -> ${href}`)
    }
  }

  assert.deepEqual([...missing], [], `broken internal links:\n  ${[...missing].join('\n  ')}`)
})

test('the rendered pages carry the locale aware chrome', () => {
  const zh = page('/zh/blog/')
  assert.match(zh, /博客|中文/u, 'the Chinese locale did not use its translated strings')

  // Translated UI strings reach the server rendered HTML, not just the client.
  const zhGuide = page('/zh/guide/')
  assert.match(zhGuide, /语言|本页目录/u, 'the Chinese locale fell back to English chrome')
})

test('the table of contents is client only so hydration cannot mismatch', () => {
  // The headings it needs exist only in the DOM, so the server must not emit
  // the nav; `ClientOnly` is what guarantees that.
  const guide = page('/guide/')
  assert.ok(
    !/<nav[^>]*class="github-toc"/u.test(guide),
    'the server rendered the table of contents, which will mismatch on hydration',
  )
})

test('the skip link and main landmark are present so the page is keyboard reachable', () => {
  const html = page('/guide/')
  assert.match(html, /class="github-skip-link"/u)
  assert.match(html, /href="#github-main-content"/u)
  assert.match(html, /id="github-main-content"/u)
})

test('a tag link inside a locale never points at another locale', () => {
  // `/zh/posts/one.html` carries the tag `shared`, which also exists in the
  // root locale. Listed at `/zh/blog/tags/`, its tag link must stay in `/zh/`
  // or the reader lands on the English listing of the same tag name.
  const zhTag = page('/zh/blog/tags/')
  for (const href of links(zhTag)) {
    if (!href.includes('/tags/')) continue
    assert.ok(href.startsWith('/zh/'), `${href} links out of the Chinese locale`)
  }

  // And the reverse: the root listing must not link into `/zh/`.
  for (const href of links(page('/blog/tags/'))) {
    if (!href.includes('/tags/')) continue
    assert.ok(!href.startsWith('/zh/'), `${href} leaks into the Chinese locale`)
  }
})

test('a post shows its reading time next to the date', () => {
  const html = page('/blog/')
  assert.match(html, /min read/u, 'the post list lost its reading time')
  // The date is a `<time>` element so machines can read it too.
  assert.match(html, /<time[^>]+datetime="/u)
})

test('a locale that moves its blog still generates a reachable tag index', () => {
  for (const route of ['/zh/blog/tags/', '/zh/blog/archives/']) {
    for (const href of links(page('/zh/blog/'))) {
      if (!href.startsWith('/zh/blog/')) continue
      assert.ok(pageExists(href), `/zh/blog/ links to a missing route: ${href}`)
    }
    assert.ok(pageExists(route), `missing route: ${route}`)
  }
})

test('the build log is free of SSR errors', () => {
  for (const pattern of [/is not defined/u, /ReferenceError/u, /hydrat/iu, /\[Vue warn\]/u]) {
    assert.ok(!pattern.test(output), `build log matched ${pattern}`)
  }
})

console.log(`\n${passed}/${passed + failures.length} integration tests passed`)
