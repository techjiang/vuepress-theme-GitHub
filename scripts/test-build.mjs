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

/** Was a page generated for a tag slug in a locale? */
const tagPage = (locale, slug) =>
  pageExists(`${locale}blog/tags/${slug}/`)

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

test('the root listing shows only the root posts, newest first', () => {
  // `/zh/posts/one.html` also starts with `/`, so locale filtering is what keeps
  // it out of the English listing. The fixture has four English posts and a page
  // size of two, so page 1 holds the two newest.
  const titles = postTitles(page('/blog/'))
  assert.deepEqual(titles, ['English math', 'English two tags'])
  assert.ok(!titles.some((title) => title.includes('中文')), `leaked a Chinese post: ${titles}`)
})

test('the blog index is paginated and every page is reachable', () => {
  // Five posts, two per page: three pages exist, the first links to the second,
  // and the last one is reachable — a pager that lists a route nobody created is
  // a 404, and a page nobody links is dead weight.
  const first = page('/blog/')
  assert.ok(pageExists('/blog/page/2/'), 'the second index page was not generated')
  assert.ok(links(first).includes('/blog/page/2/'), 'the index does not link to page 2')

  assert.deepEqual(postTitles(page('/blog/page/2/')), ['English gamma', 'English beta'])
  assert.deepEqual(postTitles(page('/blog/page/3/')), ['English alpha'])
  assert.ok(!links(page('/blog/page/3/')).includes('/blog/page/4/'), 'a fourth page was linked')
})

test('the nested locale keeps its own posts and its own blog routes', () => {
  const titles = postTitles(page('/zh/blog/'))
  assert.deepEqual(titles, ['中文文章三', '中文文章二', '中文文章一'])
  assert.ok(!titles.some((title) => title.startsWith('English')), `leaked an English post: ${titles}`)
})

test('each locale gets its own tag archives', () => {
  // `shared` exists in both locales, `english`/`C++`/`中文标签` in one each.
  assert.ok(pageExists('/blog/tags/english/'))
  assert.ok(pageExists('/blog/tags/shared/'))
  assert.ok(pageExists('/blog/tags/math/'), 'the root locale lost its math archive')

  assert.ok(pageExists('/zh/blog/tags/shared/'))
  assert.ok(pageExists('/zh/blog/tags/c-2ead0510/'), 'the C++ tag lost its archive')
  assert.ok(pageExists('/zh/blog/tags/tag-c42f0ba0/'), 'the non-ASCII tag lost its archive')
  assert.ok(!pageExists('/zh/blog/tags/english/'), 'the Chinese locale generated an English archive')
})

test('a tag type with no ASCII form still gets an archive', () => {
  // `C++` has no characters the URL rule keeps, so it falls back to a hash of
  // the name. Both locales carry such a tag, and each locale's archive lists
  // only its own posts — verified by the per-archive assertions below.
  assert.ok(tagPage('/', 'c-2ead0510'), 'the English C++ archive was not generated')
  assert.ok(tagPage('/zh/', 'c-2ead0510'), 'the Chinese C++ archive was not generated')
  assert.ok(tagPage('/zh/', 'tag-c42f0ba0'), 'the non-ASCII tag archive was not generated')
})

test('the tag slug map in the payload matches the generated folders', () => {
  // Every English post links its own tags, so a slug the client computes must be
  // a folder the build created. This is what the `tagSlugs` map exists for.
  const html = allHtml()
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n')

  for (const slug of ['c-2ead0510', 'tag-c42f0ba0', 'shared', 'math']) {
    assert.ok(
      html.includes(`/tags/${slug}/`) || html.includes(`/zh/blog/tags/${slug}/`),
      `no page links the tag archive ${slug}`,
    )
  }
})

test('every tag archive lists exactly the posts that carry the tag', () => {
  // The archive is paginated the same way the index is, so `shared` (three
  // posts, page size two) shows its newest two here and the rest on page 2.
  // `shared` is on three English posts and the page size is two, newest first.
  assert.deepEqual(postTitles(page('/blog/tags/shared/')), ['English two tags', 'English gamma'])
  assert.deepEqual(postTitles(page('/blog/tags/shared/page/2/')), ['English alpha'])
  // `shared` is on two Chinese posts now, and the page size is two.
  assert.deepEqual(postTitles(page('/zh/blog/tags/shared/')), ['中文文章三', '中文文章一'])
  assert.deepEqual(postTitles(page('/zh/blog/tags/c-2ead0510/')), ['中文文章二'])
})

test('a tag archive is paginated and links to the rest of its own pages', () => {
  const first = page('/blog/tags/shared/')
  assert.ok(links(first).includes('/blog/tags/shared/page/2/'), 'the tag pager is missing page 2')
  assert.ok(!links(first).some((href) => /^\/blog\/page\//u.test(href)), 'the tag pager left the tag')

  // Page 2 must not be read as a tag literally named `2`.
  assert.match(page('/blog/tags/shared/page/2/'), /shared/u)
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

test('client only widgets stay out of the server rendered markup', () => {
  // The table of contents and the reading progress bar both read something the
  // server cannot know (the DOM, the scroll position). `ClientOnly` leaves a
  // comment placeholder, so neither may appear in the HTML — and the inline
  // style the scroll handler writes must not either.
  const html = page('/guide/')
  assert.ok(!html.includes('github-reading-progress'), 'the progress bar was server rendered')
  assert.ok(!html.includes('github-toc'), 'the table of contents was server rendered')
  assert.ok(!/style="--github-progress/u.test(html), 'a scroll position reached the server HTML')
})

test('the navbar toggle announces the drawer it controls', () => {
  // The drawer is closed on the server, so only the contract is in the HTML: the
  // button names the id it opens, and `aria-expanded` starts false. The browser
  // tests cover what happens once it is open.
  const html = page('/guide/')
  assert.match(html, /aria-controls="github-navbar-drawer"/u)
  assert.match(html, /class="github-navbar-toggle"[^>]*aria-expanded="false"/u)
})

test('a code block keeps its content addressable for the copy button', () => {
  // The client adds the language badge and the copy button to this markup, so
  // the wrapper class the renderer emits is the contract it relies on.
  const html = page('/guide/')
  assert.match(html, /class="language-js"/u, 'the code fence lost its language class')
  assert.match(html, /<pre><code/u, 'the code block shell changed shape')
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

test('a tag link never points at a tag page that was not generated', () => {
  // The slug map is built on the Node side and read by the client, so a mismatch
  // would be a link to a missing route rather than a build error.
  for (const file of allHtml()) {
    const html = readFileSync(file, 'utf8')
    for (const href of links(html)) {
      if (!href.includes('/tags/') || href.endsWith('/tags/')) continue
      assert.ok(pageExists(href), `${file.replace(dist, '')} links to a missing tag page: ${href}`)
    }
  }
})


test('a container component body is rendered as markdown in the build', () => {
  // A component in markdown reaches Vue as an opaque block, so its body used to
  // be printed as the author typed it. This asserts on the real build output,
  // because the rule runs at build time and a unit test alone cannot prove it
  // was wired into the theme.
  const html = readFileSync(resolve(dist, 'guide/components.html'), 'utf8')

  const noteBody = html.slice(html.indexOf('Note with markdown'))
  assert.ok(
    !/`inline code`/u.test(noteBody),
    'the source of an inline code span leaked into the rendered note',
  )
  assert.ok(
    /<code[^>]*>inline code<\/code>/u.test(noteBody),
    'inline code inside a component body was not rendered',
  )
  assert.ok(
    /<strong>bold text<\/strong>/u.test(noteBody),
    'bold text inside a component body was not rendered',
  )
  assert.ok(
    /<li>first item<\/li>/u.test(noteBody),
    'a list inside a component body was not rendered',
  )

  // A card body keeps its markup. The unlinked card is the one that may hold a
  // link: a linked card is already an `<a>`, and a nested anchor is invalid
  // HTML — the browser reparents it, which is a hydration mismatch.
  const plainCard = html.slice(html.indexOf('An unlinked card body'))
  assert.ok(/href="\/guide\/"/u.test(plainCard), 'a link in a card body was lost')

  const linkedCard = html.slice(html.indexOf('A linked card body'))
  assert.ok(/<code[^>]*>inline code<\/code>/u.test(linkedCard), 'inline code in a card was not rendered')
  assert.ok(/<strong>emphasis<\/strong>/u.test(linkedCard), 'emphasis in a card was not rendered')
})

test('numbered steps count up in the server rendered markup', () => {
  // The numbers used to be handed out from `onMounted`, which does not run while
  // rendering to a string: every step came out as "1" in the HTML, and only the
  // hydration pass corrected them. That is a mismatch on every page with steps.
  const html = readFileSync(resolve(dist, 'guide/components.html'), 'utf8')
  const markers = [...html.matchAll(/w-step-marker"><!--\[-->(\d+)<!--\]-->/gu)].map((m) => m[1])

  assert.ok(markers.length >= 3, `expected steps on the components page, found ${markers.length}`)
  assert.deepEqual(
    markers,
    ['1', '2', '3', '4'],
    `the rendered step numbers are wrong: ${markers.join(', ')}`,
  )
})


test('every generated blog page has a description of its own', () => {
  // They used to fall back to the site description, so `/blog/`, every tag page
  // and the archives advertised the same sentence to a crawler and to every
  // link preview — a dozen URLs with one description.
  const descriptions = new Map()

  for (const route of ['/blog/', '/blog/tags/', '/blog/archives/', '/blog/tags/shared/']) {
    const html = page(route)
    const description = html.match(/<meta name="description" content="([^"]*)"/u)?.[1]

    assert.ok(description, `no description on ${route}`)
    descriptions.set(route, description)
  }

  assert.equal(
    new Set(descriptions.values()).size,
    descriptions.size,
    `two generated pages share a description: ${JSON.stringify([...descriptions])}`,
  )
})

test('generated blog pages carry seo tags, not just the markdown ones', () => {
  // `@vuepress/plugin-seo` walks `app.pages` in its own `onInitialized`, which
  // ran *before* the theme generated the blog pages — so those pages had no
  // OGP and no JSON-LD at all, while every markdown page had both.
  for (const route of ['/blog/', '/blog/tags/', '/blog/archives/']) {
    const html = page(route)

    assert.ok(/property="og:title"/u.test(html), `no og:title on ${route}`)
    assert.ok(/property="og:description"/u.test(html), `no og:description on ${route}`)
    assert.ok(/application\/ld\+json/u.test(html), `no JSON-LD on ${route}`)
  }
})

test('the feed carries posts, not the whole documentation site', () => {
  // The plugin's default filter is "every page that is not the landing page",
  // so a subscriber got the entire guide tree in reverse commit order.
  const rss = readFileSync(resolve(dist, 'rss.xml'), 'utf8')
  // Item links only: the channel itself carries a `<link>` to the site root,
  // which is not an item and must not be read as one.
  const links = [...rss.matchAll(/<item>[\s\S]*?<link>(https?:[^<]+)<\/link>/gu)].map((match) =>
    match[1].replace(/^https?:\/\/[^/]+/u, ''),
  )

  assert.ok(links.length > 0, 'the build generated no feed items')
  assert.ok(
    links.every((link) => link.startsWith('/posts/')),
    `the feed carries a non-post page: ${links.filter((link) => !link.startsWith('/posts/'))}`,
  )

  // Newest first, which is the order a reader expects from a feed.
  const published = [...rss.matchAll(/<pubDate>([^<]+)<\/pubDate>/gu)].map((match) =>
    Date.parse(match[1]),
  )
  assert.deepEqual(
    published,
    [...published].sort((a, b) => b - a),
    'the feed items must be sorted newest first',
  )
})

test('a locale feed carries only that locale\'s posts', () => {
  const rss = readFileSync(resolve(dist, 'zh', 'rss.xml'), 'utf8')
  const links = [...rss.matchAll(/<item>[\s\S]*?<link>(https?:[^<]+)<\/link>/gu)].map((match) =>
    match[1].replace(/^https?:\/\/[^/]+/u, ''),
  )

  assert.ok(links.length > 0, 'the zh feed is empty')
  assert.ok(
    links.every((link) => link.startsWith('/zh/posts/')),
    `the zh feed leaked another locale: ${links.filter((link) => !link.startsWith('/zh/posts/'))}`,
  )
})

test('a post links to related posts from its own locale only', () => {
  // `shared` exists in both locales. The English `alpha` shares it with the
  // English `gamma` *and* with both Chinese posts; the related block has to keep
  // the Chinese ones out, or a reader is sent to an article they cannot read.
  const html = readFileSync(resolve(dist, 'posts/alpha.html'), 'utf8')

  assert.ok(/github-related-title/u.test(html), 'the related block was not rendered')
  assert.ok(
    !/href="\/zh\/posts\//u.test(html),
    'the related block linked to a post of another locale',
  )
})

console.log(`\n${passed}/${passed + failures.length} integration tests passed`)
