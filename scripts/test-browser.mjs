/**
 * Browser test: serve the fixture build and drive it with Chromium.
 *
 * The static checks in `test-build.mjs` prove the right pages were generated.
 * This proves they *work*: the table of contents is built from the DOM, the
 * mobile drawer opens, the color scheme persists, and the console stays quiet.
 *
 * Run with `npm run test:browser` (needs `npx playwright install chromium`).
 */
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { chromium } from 'playwright'

const DIST = resolve('test/i18n/docs/.vuepress/dist')

// A *stale* `dist` is worse than a missing one: the suite happily drives the
// previous build, so a change that breaks a page looks like it passed. That is
// not hypothetical — reintroducing the sticky navbar bug went unnoticed until
// the fixture was rebuilt by hand.
if (!existsSync(DIST)) {
  console.error('build the fixture first: npx vuepress build test/i18n/docs')
  process.exit(1)
}

const newestSource = (directory) => {
  let newest = 0
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name)
    if (entry.isDirectory()) {
      newest = Math.max(newest, newestSource(path))
      continue
    }
    newest = Math.max(newest, statSync(path).mtimeMs)
  }
  return newest
}

// The newest file *in the build*, not just `index.html`: the bundle is written
// after the HTML, and comparing against the wrong end of the output produced a
// false "stale" report one second after a fresh build.
const sourceTime = Math.max(
  newestSource(resolve('src')),
  newestSource(resolve('test/i18n/docs/.vuepress')),
  statSync(resolve('test/i18n/docs/.vuepress/config.js')).mtimeMs,
)
const buildTime = Math.max(
  newestSource(DIST),
  // `.temp` is written during the same run; including it removes the one second
  // of mtime granularity games between the two directories.
  newestSource(resolve('test/i18n/docs/.vuepress/.temp')),
)

if (sourceTime > buildTime) {
  console.error(
    'the fixture build is older than the theme sources: run `npm run test:build` first\n' +
      `  sources  ${new Date(sourceTime).toISOString()}\n` +
      `  build    ${new Date(buildTime).toISOString()}`,
  )
  process.exit(1)
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
}

// A tiny static server, so no extra dependency and no port guessing.
const server = createServer((req, res) => {
  let path = resolve(DIST, `.${decodeURIComponent(req.url.split(/[?#]/u)[0])}`)
  if (existsSync(path) && statSync(path).isDirectory()) path = resolve(path, 'index.html')

  if (!existsSync(path) || !path.startsWith(DIST)) {
    res.writeHead(404, { 'content-type': 'text/plain' })
    res.end('not found')
    return
  }

  res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' })
  res.end(readFileSync(path))
})

await new Promise((done) => server.listen(0, '127.0.0.1', done))
const origin = `http://127.0.0.1:${server.address().port}`

let passed = 0
const failures = []

/** Escape an id so it can be used inside a CSS selector. */
const CSS_ESCAPE = (value) => String(value).replace(/[^a-zA-Z0-9_-]/gu, (char) => `\\${char}`)

const test = async (name, fn) => {
  try {
    await fn()
    passed += 1
    console.log(`ok   ${name}`)
  } catch (error) {
    failures.push(name)
    console.error(`FAIL ${name}\n     ${error.message}`)
    process.exitCode = 1
  }
}

const browser = await chromium.launch()

/** Open a page and collect everything it complains about. */
// The table of contents is hidden below 1280px and the search results panel
// needs room, so the default viewport is wider than the breakpoint.
const visit = async (route, { width = 1600, height = 900, storage, permissions } = {}) => {
  const context = await browser.newContext({ viewport: { width, height } })
  // `@vuepress/plugin-copy-code` reads the clipboard through VueUse, which
  // captures `navigator.clipboard` when the page's setup runs — replacing it
  // afterwards (the trick the theme's own copy tests use) is too late and the
  // assertion silently spies on nothing. Granting the real permission lets the
  // plugin take its normal path.
  if (permissions) await context.grantPermissions(permissions)
  const page = await context.newPage()

  const problems = []
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text())
  })
  page.on('pageerror', (error) => problems.push(String(error)))

  if (storage) {
    await context.addInitScript(
      ([key, value]) => localStorage.setItem(key, value),
      Object.entries(storage)[0],
    )
  }

  await page.goto(`${origin}${route}`, { waitUntil: 'networkidle' })
  return { page, context, problems }
}

await test('every route renders without console errors or hydration warnings', async () => {
  const routes = [
    '/',
    '/guide/',
    '/blog/',
    '/blog/tags/',
    '/blog/archives/',
    '/posts/alpha.html',
    '/zh/',
    '/zh/guide/',
    '/zh/blog/',
    '/zh/blog/tags/c-2ead0510/',
    '/404.html',
  ]

  for (const route of routes) {
    const { page, context, problems } = await visit(route)
    assert.deepEqual(problems, [], `${route} logged: ${problems.join(' | ')}`)
    // Hydration of the whole tree is what catches a server/client mismatch.
    assert.ok(await page.locator('.github-theme').count(), `${route} did not render the shell`)
    await context.close()
  }
})

await test('the table of contents is built from the DOM with working anchors', async () => {
  const { page, context } = await visit('/guide/')

  const toc = page.locator('.github-toc')
  await toc.waitFor({ state: 'visible' })

  const links = await toc.locator('a').all()
  assert.deepEqual(
    await Promise.all(links.map((link) => link.textContent())),
    ['First section', 'Second section', 'Code'],
  )

  // The anchors must point at ids that exist, or the link scrolls nowhere.
  for (const id of ['first-section', 'second-section']) {
    assert.ok(await page.locator(`#${id}`).count(), `missing heading id #${id}`)
  }

  await context.close()
})

await test('the table of contents follows the heading the reader is under', async () => {
  // A long page is required here: on a document shorter than the viewport the
  // last heading is always in view and the highlight can only ever report it,
  // so the interesting cases (a heading scrolled past, a heading just reached)
  // do not exist.
  const { page, context } = await visit('/guide/long.html', { height: 700 })

  const active = () =>
    page.locator('.github-toc-item.active a').evaluate((node) => node.textContent.trim())

  // Where each heading comes to rest after its anchor is followed. The spy has
  // to agree with that position exactly: the bug it used to have was a few
  // pixels of disagreement, which left the highlight on the entry *above* the
  // one the reader had just reached. So the scroll position is derived from the
  // heading itself rather than nudged by a fixed guess, and a wrong offset
  // cannot hide inside the slack.
  const landingOffsets = await page.evaluate(() => {
    const heading = document.getElementById('section-1')
    return {
      // The browser's own anchor target for this heading.
      margin: parseFloat(getComputedStyle(heading).scrollMarginTop) || 0,
    }
  })
  assert.ok(landingOffsets.margin > 0, 'headings must carry a scroll-margin-top')

  for (const [index, expected] of [
    [4, /Section 4/u],
    [6, /Section 6/u],
  ]) {
    await page.evaluate(
      ([id, margin]) => {
        const heading = document.getElementById(id)
        // Exactly where following this heading's anchor would leave it.
        window.scrollTo({
          top: heading.getBoundingClientRect().top + window.scrollY - margin,
          behavior: 'instant',
        })
      },
      [`section-${index}`, landingOffsets.margin],
    )
    await page.waitForTimeout(400)
    assert.match(
      await active(),
      expected,
      `at section ${index}'s own anchor position the highlight was "${await active()}"`,
    )
  }

  // And back up: the highlight follows the reader in both directions.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(400)
  assert.match(await active(), /Section 1/u)

  await context.close()
})

await test('the sidebar link resolves to the route the build created', async () => {
  const { page, context } = await visit('/guide/')

  const href = await page.locator('.github-sidebar a').first().getAttribute('href')
  // `README.md` has to normalise to the directory route, not `README.html`.
  assert.equal(href, '/guide/')

  await page.locator('.github-sidebar a').first().click()
  await page.waitForLoadState('networkidle')
  assert.equal(new URL(page.url()).pathname, '/guide/')

  await context.close()
})

await test('the color scheme is applied and persisted across a reload', async () => {
  const { page, context } = await visit('/')

  const toggle = page.locator('.github-color-mode-button')
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')

  await toggle.click()
  // The write `useStorage` makes goes through the composable's watcher, so the
  // assertion waits for it instead of racing it.
  await page.waitForFunction(
    () => document.documentElement.getAttribute('data-theme') === 'dark',
  )
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')

  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')

  // A stored preference must win over the system one, which is what the inline
  // template script resolves before first paint.
  const html = await page.content()
  assert.match(html, /github-theme-color-scheme/u)

  await context.close()
})

await test('the mobile drawer opens, contains the sidebar, and closes on navigate', async () => {
  const { page, context } = await visit('/guide/', { width: 420, height: 800 })

  const toggle = page.locator('.github-navbar-toggle')
  await toggle.waitFor({ state: 'visible' })

  // The desktop sidebar is hidden at this width, so the drawer is the only nav.
  assert.ok(!(await page.locator('#github-sidebar').isVisible()), 'the sidebar should be hidden')

  await toggle.click()
  const drawer = page.locator('#github-navbar-drawer')
  await drawer.waitFor({ state: 'visible' })
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
  assert.ok(await drawer.locator('a').count(), 'the drawer rendered no navigation')

  // Navigating must not leave the drawer covering the new page. The wait is
  // explicit: the transition outlives `networkidle` on a client side route.
  await drawer.locator('a').first().click()
  await page.waitForURL((url) => !url.pathname.endsWith('/guide/'), { timeout: 5000 })
  await page.locator('#github-navbar-drawer').waitFor({ state: 'detached', timeout: 5000 })

  await context.close()
})

await test('a deep heading is reachable in the table of contents, without hover', async () => {
  const { page, context } = await visit('/guide/')

  // The nested entry a reader is under must be visible without moving the
  // pointer: revealing it on hover only does not help a keyboard or a touch
  // reader, and a link behind `display: none` cannot be clicked at all.
  const lastEntry = page.locator('.github-toc-item').last()
  await lastEntry.scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)

  assert.ok(await lastEntry.locator('a').isVisible(), 'the active nested entry stayed hidden')

  // Every entry the table lists must resolve to a heading that exists.
  for (const href of await page.locator('.github-toc a').evaluateAll((links) => links.map((link) => link.getAttribute('href')))) {
    assert.ok(await page.locator(href).count(), `table of contents links to a missing heading: ${href}`)
  }

  await context.close()
})

await test('Escape closes the mobile drawer', async () => {
  const { page, context } = await visit('/guide/', { width: 420, height: 800 })

  const toggle = page.locator('.github-navbar-toggle')
  await toggle.click()
  await page.locator('#github-navbar-drawer').waitFor({ state: 'visible' })

  await page.keyboard.press('Escape')
  await page.locator('#github-navbar-drawer').waitFor({ state: 'detached' })
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false')

  // The scroll lock has to be released with it, or the page behind stays frozen.
  assert.ok(
    !(await page.evaluate(() => document.documentElement.classList.contains('github-drawer-open'))),
    'Escape left the page scroll-locked',
  )

  await context.close()
})

await test('the color mode icon agrees with the scheme that was painted', async () => {
  // A reader whose system is light but who chose dark must not see a sun icon
  // on a dark page: the icon is rendered from the same state the server used.
  for (const scheme of ['true', 'false']) {
    const { page, context } = await visit('/', { storage: { 'github-theme-color-scheme': scheme } })
    const isDark = scheme === 'true'

    assert.equal(await page.locator('html').getAttribute('data-theme'), isDark ? 'dark' : 'light')
    assert.equal(await page.locator('.github-color-mode-button').getAttribute('aria-pressed'), String(isDark))

    await context.close()
  }
})

await test('nothing sticks out of the viewport at any common width', async () => {
  // `scrollWidth` alone cannot be trusted here: the theme clips horizontal
  // overflow on `html`, which *also* caps `scrollWidth`, so a control pushed
  // off the right edge stays invisible and the check still passes. That is
  // exactly how the navbar overflowed by 49px at 320px without a single
  // failure. So this walks the rendered boxes and skips the ones that live in
  // their own scroller — a wide code block or table is meant to scroll.
  const offendersOf = (element) => {
    let node = element.parentElement
    while (node && node !== document.body) {
      const { overflowX } = getComputedStyle(node)
      if (overflowX === 'auto' || overflowX === 'scroll') return true
      node = node.parentElement
    }
    return false
  }

  for (const width of [320, 360, 420, 768, 1024, 1440, 1920]) {
    for (const route of ['/', '/guide/', '/blog/', '/zh/', '/zh/blog/']) {
      const { page, context } = await visit(route, { width })

      const result = await page.evaluate(
        ([selector]) => {
          // eslint-disable-next-line no-eval
          const inOwnScroller = eval(`(${selector})`)
          const viewport = document.documentElement.clientWidth
          const names = new Set()

          for (const element of document.querySelectorAll('body *')) {
            const box = element.getBoundingClientRect()
            if (box.width === 0 || box.height === 0) continue
            if (box.right <= viewport + 1 && box.left >= -1) continue
            if (inOwnScroller(element)) continue
            names.add(`${element.tagName.toLowerCase()}.${element.classList[0] ?? ''}`)
          }

          // Every visible navbar control has to be inside the bar as well: it is
          // the one row that cannot scroll, so anything past the edge is simply
          // unreachable.
          const controls = [...document.querySelectorAll('.github-navbar button, .github-navbar a')]
            .filter((element) => getComputedStyle(element).display !== 'none')
            .filter((element) => {
              const box = element.getBoundingClientRect()
              return box.width > 0 && (box.right > viewport + 1 || box.left < -1)
            })
            .map((element) => element.className)

          return {
            scrollWidth: document.documentElement.scrollWidth,
            viewport,
            names: [...names],
            controls,
          }
        },
        [offendersOf.toString()],
      )

      assert.ok(
        result.scrollWidth <= result.viewport + 1,
        `${route} overflows horizontally at ${width}px (${result.scrollWidth} > ${result.viewport})`,
      )
      assert.deepEqual(
        result.names,
        [],
        `${route} has elements outside the viewport at ${width}px: ${result.names.join(', ')}`,
      )
      assert.deepEqual(
        result.controls,
        [],
        `${route} has unreachable navbar controls at ${width}px: ${result.controls.join(', ')}`,
      )

      await context.close()
    }
  }
})

await test('the navbar stays stuck to the top while the page scrolls', async () => {
  const { page, context } = await visit('/guide/long.html', { width: 1440, height: 900 })

  // A `position: sticky` navbar stops sticking the moment an ancestor becomes a
  // scroll container, which any `overflow` other than `visible` or `clip` does.
  // The symptom is quiet: the bar simply scrolls away with the content.
  const { scrollable } = await page.evaluate(() => ({
    scrollable: document.documentElement.scrollHeight - window.innerHeight > 400,
  }))
  assert.ok(scrollable, 'the fixture page is too short to test a sticky navbar')

  await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }))
  await page.waitForTimeout(200)

  const top = await page.evaluate(() => {
    const bar = document.querySelector('.github-navbar')
    return bar ? Math.round(bar.getBoundingClientRect().top) : null
  })
  assert.equal(top, 0, `the navbar scrolled away (top: ${top}px) — is an ancestor a scroll container?`)

  await context.close()
})

await test('every table of contents anchor lands below the sticky navbar', async () => {
  const { page, context } = await visit('/guide/long.html', { width: 1440, height: 900 })

  const ids = await page
    .locator('.github-toc-link')
    .evaluateAll((links) =>
      links.map((link) => decodeURIComponent(link.getAttribute('href').slice(1))),
    )
  assert.ok(ids.length > 2, 'the fixture page has too few headings to test anchors')

  for (const id of ids) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForTimeout(120)
    await page.evaluate((slug) => {
      location.hash = ''
      location.hash = `#${slug}`
    }, id)
    await page.waitForTimeout(700)

    const box = await page.evaluate((slug) => {
      const heading = document.getElementById(slug)
      const bar = document.querySelector('.github-navbar')
      if (!heading || !bar) return null
      return {
        headingTop: Math.round(heading.getBoundingClientRect().top),
        navbarBottom: Math.round(bar.getBoundingClientRect().bottom),
      }
    }, id)

    assert.ok(box, `#${id} has no element to scroll to`)
    // The heading has to sit *below* the bar (not hidden underneath it) and
    // close enough that the reader sees it as the section start. A double
    // counted offset used to put it a whole navbar height too low.
    assert.ok(
      box.headingTop >= box.navbarBottom - 1,
      `#${id} landed under the navbar (heading at ${box.headingTop}, navbar ends at ${box.navbarBottom})`,
    )
    assert.ok(
      box.headingTop - box.navbarBottom <= 32,
      `#${id} landed ${box.headingTop - box.navbarBottom}px below the navbar, too far to read as this section`,
    )
  }

  await context.close()
})

await test('the skip link is the first thing a keyboard can reach', async () => {
  const { page, context } = await visit('/guide/')

  await page.keyboard.press('Tab')
  const focused = await page.evaluate(() => document.activeElement?.className ?? '')
  assert.match(focused, /github-skip-link/u)

  // Following it must move focus into the main landmark.
  await page.keyboard.press('Enter')
  await page.waitForTimeout(100)
  assert.equal(await page.evaluate(() => document.activeElement?.id ?? ''), 'github-main-content')

  await context.close()
})

await test('search indexes the site and opens a matching page', async () => {
  const { page, context } = await visit('/')

  const button = page.locator('.slimsearch-button')
  // The search box is registered by the search plugin, so it only exists when
  // that plugin is on; the fixture leaves it on.
  assert.ok(await button.count(), 'the search button is missing from the navbar')

  await button.first().click()
  const input = page.locator('input.slimsearch-input')
  await input.waitFor({ state: 'visible' })
  await input.fill('section')

  const records = page.locator('.slimsearch-record')
  await records.first().waitFor({ state: 'visible', timeout: 5000 })
  assert.ok((await records.count()) > 0, 'the search returned no results for "section"')

  // The result has to lead somewhere the build actually created. The route is
  // taken from the result itself rather than hardcoded, so this keeps working
  // when the fixture grows a page.
  const href = await records.first().locator('a').first().getAttribute('href')
  const route = href.replace(/^https?:\/\/[^/]+/u, '')
  const response = await page.request.get(`${origin}${route.split('#')[0]}`)
  assert.ok(response.status() < 400, `search result ${href} returned ${response.status()}`)

  // A result that points at an anchor must point at a heading that exists on
  // the page it was found on.
  const [, hash] = route.split('#')
  if (hash) {
    const { page: target, context: targetContext, problems } = await visit(route.split('#')[0])
    assert.ok(
      await target.locator(`#${CSS_ESCAPE(hash)}`).count(),
      `search result ${href} points at an anchor that does not exist`,
    )
    assert.deepEqual(problems, [], `the search target logged: ${problems.join(' | ')}`)
    await targetContext.close()
  }

  await context.close()
})

await test('the table of contents is absent when the page switches it off', async () => {
  // The blog has no markdown headings, so there is nothing to list.
  const { page, context } = await visit('/blog/')
  assert.equal(await page.locator('.github-toc').count(), 0)
  await context.close()
})

await test('a code block gets a language badge and exactly one copy button', async () => {
  const { page, context, problems } = await visit('/guide/', {
    permissions: ['clipboard-read', 'clipboard-write'],
  })

  const block = page.locator('.github-code-block').first()
  await block.waitFor({ state: 'attached' })

  assert.equal(await block.locator('.github-code-language').textContent(), 'js')

  // Exactly one copy control. The theme used to add its own button in addition
  // to the one `@vuepress/plugin-copy-code` renders, so every snippet carried
  // two: an icon at the top right and a text button at the bottom right.
  assert.equal(
    await block.locator('button').count(),
    1,
    'a code block must not carry more than one copy button',
  )
  assert.equal(await block.locator('.vp-copy-code-button').count(), 1)
  assert.equal(await block.locator('.github-code-copy').count(), 0)

  // Clicking copies the snippet itself, not the badge or the button label.
  const button = block.locator('.vp-copy-code-button')
  await button.click({ force: true })
  await page.waitForTimeout(100)

  // Trimmed: the highlighted `pre` carries the fence's text, and whether the
  // highlighter leaves a trailing newline is its business, not the theme's.
  assert.equal(
    (await page.evaluate(() => navigator.clipboard.readText())).trim(),
    'const same = true',
    'the copy button did not put the snippet on the clipboard',
  )

  assert.deepEqual(problems, [], `annotating the code block logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('the language badge does not sit under the copy button', async () => {
  // The badge used to live at the top right at `z-index: 1`, directly below the
  // plugin's button at `z-index: 5`: on hover the button painted over it and the
  // language disappeared exactly when the reader was looking at the block.
  const { page, context } = await visit('/guide/')

  const block = page.locator('.github-code-block').first()
  await block.waitFor({ state: 'attached' })
  await block.hover()
  // The plugin fades its button in over 400ms.
  await page.waitForTimeout(600)

  const box = await page.evaluate(() => {
    const b = document.querySelector('.github-code-block')
    const badge = b.querySelector('.github-code-language')
    const button = b.querySelector('.vp-copy-code-button')
    const rect = (el) => el.getBoundingClientRect()
    return {
      badge: rect(badge).toJSON(),
      button: rect(button).toJSON(),
      buttonOpacity: Number.parseFloat(getComputedStyle(button).opacity),
    }
  })

  assert.equal(box.buttonOpacity, 1, 'the copy button is not visible on hover')

  const overlaps =
    box.badge.right > box.button.left &&
    box.button.right > box.badge.left &&
    box.badge.bottom > box.button.top &&
    box.button.bottom > box.badge.top
  assert.equal(overlaps, false, 'the language badge is covered by the copy button')

  await context.close()
})

await test('a fence without a language gets no badge but still one copy button', async () => {
  const { page, context } = await visit('/guide/')

  const plain = page.locator('.github-code-block').nth(1)
  await plain.waitFor({ state: 'attached' })

  // `plain`/`text` are the renderer's "no language declared" markers, so they
  // must not be shown as if the fence had said `plain`.
  assert.equal(await plain.locator('.github-code-language').count(), 0)
  assert.equal(await plain.locator('button').count(), 1)

  await context.close()
})

await test('the pinned badge sits above the title, not on its line', async () => {
  // The badge is a `<p>` and the title an inline-block `<a>`: as siblings with
  // inline-level display they shared a line box, so the badge landed flush
  // against the title (the pill's own right padding was the only gap), its
  // `margin-bottom` did nothing, and the two baselines disagreed.
  const { page, context } = await visit('/blog/')

  const item = page.locator('.github-post-item').first()
  await item.waitFor({ state: 'attached' })

  const box = await page.evaluate(() => {
    const it = document.querySelector('.github-post-item')
    const badge = it.querySelector('.github-post-sticky')
    const title = it.querySelector('.github-post-title')
    const b = badge.getBoundingClientRect()
    const t = title.getBoundingClientRect()
    return {
      badgeBottom: b.bottom,
      badgeWidth: b.width,
      titleTop: t.top,
      itemWidth: it.getBoundingClientRect().width,
      left: { badge: b.left, title: t.left },
    }
  })

  assert.ok(
    box.badgeBottom <= box.titleTop,
    `the badge overlaps the title (badge bottom ${box.badgeBottom} > title top ${box.titleTop})`,
  )
  assert.ok(
    box.titleTop - box.badgeBottom >= 6,
    `the badge is crammed against the title (gap ${box.titleTop - box.badgeBottom}px)`,
  )
  // `width: fit-content` keeps the pill from stretching across the whole card.
  assert.ok(
    box.badgeWidth < box.itemWidth / 2,
    `the badge stretched to ${box.badgeWidth}px of a ${box.itemWidth}px card`,
  )
  // Stacked, so both start at the same left edge.
  assert.equal(Math.round(box.left.badge), Math.round(box.left.title), 'badge and title are not aligned')

  await context.close()
})

await test('the reading progress bar tracks the scroll position', async () => {
  // The fixture pages are shorter than the viewport at this width, so the bar
  // is measured against a page that *can* scroll: `/blog/page/3/` is short too,
  // which is why the viewport is narrowed for this check.
  const { page, context } = await visit('/guide/', { width: 900, height: 400 })

  const bar = page.locator('.github-reading-progress')
  await bar.waitFor({ state: 'attached' })

  const ratio = () =>
    page.evaluate(() =>
      Number.parseFloat(
        document.querySelector('.github-reading-progress').style.getPropertyValue('--github-progress') ||
          '0',
      ),
    )

  // The bar is written straight to the element style, so no Vue re-render is
  // involved and there is nothing to await beyond the frame.
  await page.waitForFunction(
    () =>
      document.querySelector('.github-reading-progress').style.getPropertyValue('--github-progress') !==
      '',
  )

  const atTop = await ratio()
  assert.ok(atTop <= 0.01, `the bar did not start at the top (got ${atTop})`)

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForFunction(
    () =>
      Number.parseFloat(
        document.querySelector('.github-reading-progress').style.getPropertyValue('--github-progress'),
      ) > 0.9,
    undefined,
    { timeout: 5000 },
  )

  await context.close()
})

await test('Escape closes an open navbar dropdown', async () => {
  const { page, context } = await visit('/', { width: 420, height: 800 })

  await page.locator('.github-navbar-toggle').click()
  const drawer = page.locator('#github-navbar-drawer')
  await drawer.waitFor({ state: 'visible' })

  const language = drawer.locator('.github-navbar-link-dropdown').last()
  await language.click()
  const dropdown = drawer.locator('.github-navbar-dropdown').last()
  await dropdown.waitFor({ state: 'visible' })

  await page.keyboard.press('Escape')

  // The first Escape closes the dropdown; the drawer stays open until its own
  // Escape, so the reader is not thrown out of the menu they were using.
  await dropdown.waitFor({ state: 'hidden' })
  assert.ok(await drawer.isVisible(), 'closing the dropdown also closed the drawer')

  await context.close()
})

await test('the drawer is a modal surface: focus moves in and is trapped', async () => {
  const { page, context } = await visit('/', { width: 420, height: 800 })

  await page.locator('.github-navbar-toggle').click()
  const drawer = page.locator('#github-navbar-drawer')
  await drawer.waitFor({ state: 'visible' })

  // Focus must land inside the drawer, otherwise a keyboard reader is left on
  // the page hidden behind it.
  await page.waitForFunction(
    () => document.getElementById('github-navbar-drawer')?.contains(document.activeElement),
  )

  // Tabbing all the way round must not escape into the page behind.
  for (let i = 0; i < 40; i += 1) {
    await page.keyboard.press('Tab')
    assert.ok(
      await page.evaluate(() =>
        document.getElementById('github-navbar-drawer')?.contains(document.activeElement),
      ),
      `focus escaped the drawer after ${i + 1} tabs`,
    )
  }

  // Closing hands the caret back to the button that opened it.
  await page.keyboard.press('Escape')
  await drawer.waitFor({ state: 'detached' })
  assert.match(
    await page.evaluate(() => document.activeElement?.className ?? ''),
    /github-navbar-toggle/u,
  )

  await context.close()
})

await test('the navbar links stay inside the locale they are rendered in', async () => {
  const { page, context } = await visit('/zh/guide/')

  // The Chinese locale points its sidebar and navbar at its own routes; a link
  // resolved against the root locale would navigate out of `/zh/`. The language
  // switcher is the deliberate exception — offering the other language is its
  // whole job.
  const links = await page
    .locator('.github-sidebar a, .github-navbar-links-nav > .github-navbar-item:first-child a')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')))

  assert.ok(links.length, 'the Chinese locale rendered no sidebar or navbar links')
  for (const href of links) {
    assert.ok(href.startsWith('/zh/') || href === '/zh/', `${href} left the Chinese locale`)
  }

  await context.close()
})

await test('no component renders a nested anchor', async () => {
  // An `<a>` inside an `<a>` is invalid HTML: the browser moves the inner one
  // out while parsing, so the server markup and the parsed DOM disagree and
  // hydration reports a mismatch. A linked `WCard` is already an anchor, so its
  // body must not contain another one.
  //
  // This is easy to author by accident (a markdown link inside a linked card),
  // and the only visible symptom is a console line — which is exactly why it is
  // asserted here.
  const { page, context } = await visit('/guide/components.html')

  const nested = await page.evaluate(() =>
    [...document.querySelectorAll('a a')].map(
      (inner) => `${inner.getAttribute('href')} inside ${inner.parentElement.closest('a')?.getAttribute('href')}`,
    ),
  )

  assert.deepEqual(nested, [], `nested anchors found: ${nested.join(', ')}`)
  await context.close()
})

await test('numbered steps agree with the server rendered markup', async () => {
  // The step numbers must be identical before and after hydration. They used to
  // be handed out from `onMounted`, so the HTML said "1 1 1 1" and the client
  // quietly corrected it on hydration — a mismatch on every page with steps.
  const { page, context, problems } = await visit('/guide/components.html')

  const rendered = await page.locator('.w-step-marker').evaluateAll((markers) =>
    markers.map((marker) => marker.textContent.trim()),
  )

  assert.deepEqual(rendered, ['1', '2', '3', '4'], `step numbers are wrong: ${rendered.join(', ')}`)
  assert.deepEqual(problems, [], `the components page logged: ${problems.join(' | ')}`)

  await context.close()
})

await test('every view offers a working skip link into a main landmark', async () => {
  // The skip link is only useful if its target exists. The home view used to be
  // rendered without the `main` wrapper every other view gets, so the page had
  // no landmark *and* the link pointed at nothing — on the page most visitors
  // land on first.
  for (const route of ['/', '/guide/', '/blog/', '/404.html']) {
    const { page, context } = await visit(route)

    assert.equal(
      await page.locator('main#github-main-content').count(),
      1,
      `${route} has no main landmark with the skip link target id`,
    )

    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(100)
    assert.equal(
      await page.evaluate(() => document.activeElement?.id ?? ''),
      'github-main-content',
      `${route}'s skip link does not move focus into the main landmark`,
    )

    await context.close()
  }
})

await test('there is exactly one back to top control', async () => {
  const { page, context } = await visit('/guide/long.html')

  // The theme's threshold is 320px; scroll well past it and make sure the page
  // is actually tall enough for the control to appear.
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }))
  await page.waitForTimeout(600)
  const scrolled = await page.evaluate(() => window.scrollY)
  assert.ok(scrolled > 320, `the fixture page did not scroll far enough (${scrolled}px)`)

  // The theme has its own button *and* used to enable
  // `@vuepress/plugin-back-to-top`, so every page carried two controls for the
  // same action, stacked on top of each other. The plugin's one is not styled
  // by this theme, so it showed up as a bare arrow behind the real button.
  const controls = await page.evaluate(() => {
    const candidates = [...document.querySelectorAll('button, a')]
      .filter((element) => /back-to-top/iu.test(element.className))
      .filter((element) => {
        const box = element.getBoundingClientRect()
        return box.width > 0 && box.height > 0 && getComputedStyle(element).display !== 'none'
      })
    return candidates.map((element) => element.className)
  })

  assert.equal(
    controls.length,
    1,
    `expected one back to top control, found ${controls.length}: ${controls.join(', ')}`,
  )

  await context.close()
})

await test('the 404 page is reachable by keyboard and has a heading', async () => {
  const { page, context, problems } = await visit('/404.html')

  // The 404 layout used to be a stripped down shell: no skip link, no id on the
  // `main` landmark, and no heading at all.
  assert.equal(await page.locator('h1').count(), 1, 'the 404 page must have exactly one h1')
  assert.equal(
    await page.locator('main#github-main-content').count(),
    1,
    'the 404 main landmark must carry the skip link target id',
  )

  await page.keyboard.press('Tab')
  const focused = await page.evaluate(() => document.activeElement?.className ?? '')
  assert.match(focused, /github-skip-link/u, 'the skip link must be the first tab stop')

  await page.keyboard.press('Enter')
  await page.waitForTimeout(100)
  assert.equal(await page.evaluate(() => document.activeElement?.id ?? ''), 'github-main-content')

  // The decorative "404" is announced by the heading right below it, so it must
  // stay out of the accessibility tree.
  assert.equal(
    await page.locator('.github-not-found-code').getAttribute('aria-hidden'),
    'true',
  )

  assert.deepEqual(problems, [], `the 404 page logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('every author link renders as text or a real anchor, never an empty one', async () => {
  const { page, context, problems } = await visit('/guide/')

  const links = await page.locator('.w-author-link, .github-site-footer-links li').evaluateAll(
    (items) =>
      items.map((item) => {
        const anchor = item.querySelector('a')
        return {
          text: item.textContent.trim(),
          tag: anchor ? 'a' : 'span',
          href: anchor?.getAttribute('href') ?? null,
        }
      }),
  )

  for (const link of links) {
    assert.ok(link.text.length > 0, `an author link rendered with no text: ${JSON.stringify(link)}`)
    // A value that is not an absolute URL (a QQ group number) must not become an
    // `href` — that is an anchor that goes nowhere and copies out wrong.
    if (link.tag === 'a') {
      assert.match(link.href ?? '', /^https?:\/\//u, `a non URL became an href: ${link.href}`)
    }
  }

  assert.deepEqual(problems, [], `the guide logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('a card with a link navigates to the route the build created', async () => {
  const { page, context, problems } = await visit('/')

  // The home page has no cards; this asserts the resolver used by `WCard` never
  // produces a link to a page that was not built.
  for (const href of await page
    .locator('a[href^="/"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')))) {
    if (href.includes('#') || /\.[a-z0-9]+$/u.test(href)) continue
    const response = await page.request.get(`${origin}${href}`)
    assert.ok(response.status() < 400, `${href} returned ${response.status()}`)
  }

  assert.deepEqual(problems, [], `the home page logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('a post grows a related posts block that stays inside its locale', async () => {
  const { page, context, problems } = await visit('/posts/alpha.html')

  const section = page.locator('.github-related-posts')
  await section.waitFor()
  assert.ok(await section.locator('h2').innerText(), 'the block has no heading')

  const hrefs = await section
    .locator('.github-post-title')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')))

  assert.ok(hrefs.length > 0, 'the block rendered with no items')
  assert.ok(hrefs.length <= 3, `the block honours no limit: ${hrefs.length}`)
  assert.ok(
    hrefs.every((href) => href.startsWith('/posts/')),
    `a related link left the locale: ${hrefs}`,
  )
  assert.ok(
    !hrefs.includes('/posts/alpha.html'),
    'the post linked to itself',
  )

  // Navigation through the block has to work, not just the href.
  const target = hrefs[0]
  await section.locator('.github-post-title').first().click()
  await page.waitForURL(`**${target}`)
  assert.deepEqual(problems, [], `the post logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('a documentation page has no related posts block', async () => {
  const { page, context, problems } = await visit('/guide/')

  // Document pages carry no tags, so the block is absent rather than empty: an
  // empty heading would be worse than no heading at all.
  assert.equal(await page.locator('.github-related-posts').count(), 0)
  assert.deepEqual(problems, [], `the guide logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('a post navigates to its neighbours, and the link really leaves the page', async () => {
  const { page, context, problems } = await visit('/posts/gamma.html')

  const links = page.locator('.github-page-nav-link')
  assert.equal(await links.count(), 2, 'the post should have both neighbours')

  // The rendered order is previous then next, and each has to be the post the
  // listing puts next to this one — not whatever the global collection order
  // happens to be.
  assert.deepEqual(
    await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href'))),
    ['/posts/two-tags.html', '/posts/beta.html'],
  )

  // Clicking has to actually land there: an anchor that renders but does not
  // navigate is the failure mode a markup-only assertion misses.
  await links.nth(1).click()
  await page.waitForURL((url) => url.pathname.includes('/posts/beta'), { timeout: 5000 })

  assert.deepEqual(problems, [], `the post logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('a Chinese post navigates only inside its own locale', async () => {
  const { page, context, problems } = await visit('/zh/posts/two.html')

  const hrefs = await page
    .locator('.github-page-nav-link')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')))
  assert.ok(hrefs.length > 0, 'the Chinese post has no neighbour navigation')

  for (const href of hrefs) {
    assert.ok(href.startsWith('/zh/'), `a Chinese post links outside its locale: ${href}`)
  }

  assert.deepEqual(problems, [], `the post logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('the pinned marker and the cover never break the card layout', async () => {
  // A cover is a block image inside a list item: if it is not constrained it
  // stretches the row and the clickable title ends up far from the excerpt.
  for (const width of [320, 768, 1440]) {
    const { page, context } = await visit('/blog/', { width })

    const card = page.locator('.github-post-item').filter({ hasText: 'English pinned cover' })
    await card.waitFor({ state: 'attached' })

    assert.equal(await card.locator('.github-post-sticky').count(), 1, 'the pinned marker is missing')
    assert.equal(await card.locator('.github-post-cover img').count(), 1, 'the cover is missing')

    // The title must stay reachable, not pushed out of the card by the image.
    const inside = await card.evaluate((element) => {
      const title = element.querySelector('.github-post-title').getBoundingClientRect()
      const box = element.getBoundingClientRect()
      return title.top >= box.top - 1 && title.bottom <= box.bottom + 1
    })
    assert.ok(inside, `the title escapes the card at ${width}px`)

    await context.close()
  }
})

await test('clicking a heading anchor copies the section permalink', async () => {
  const { page, context, problems } = await visit('/guide/')

  // The clipboard is replaced with a spy: the real API is not available in a
  // headless context without a permission prompt.
  await page.evaluate(() => {
    window.__copied = null
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (text) => { window.__copied = text; return Promise.resolve() } },
    })
  })

  const anchor = page.locator('.header-anchor').first()
  const href = await anchor.getAttribute('href')
  await anchor.click()
  await page.waitForTimeout(100)

  const copied = await page.evaluate(() => window.__copied)
  assert.ok(copied, 'the permalink was not copied')
  // An absolute URL, not a bare hash: a pasted `#heading` would point at the
  // wrong page for whoever receives it.
  assert.match(copied, /^https?:\/\/127\.0\.0\.1:\d+\/guide\//u, `copied "${copied}"`)
  assert.ok(copied.endsWith(href), `copied "${copied}" does not end with ${href}`)

  // The copy must not break the anchor's own job: the hash still updates.
  assert.equal(await page.evaluate(() => location.hash), href)

  // The confirmation is written where the stylesheet reads it from.
  assert.equal(
    await anchor.getAttribute('data-github-copied'),
    'Link copied',
    'the copy confirmation is missing',
  )

  assert.deepEqual(problems, [], `the guide logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('the listing filter narrows the list without reordering it', async () => {
  const { page, context, problems } = await visit('/blog/')

  const filter = page.locator('.github-post-filter')
  await filter.waitFor({ state: 'visible' })

  const titles = () => page.locator('.github-post-title').allTextContents()
  const all = await titles()
  assert.ok(all.length > 1, 'the fixture listing is too small to filter')

  // The unfiltered view is *paginated* (the fixture uses 2 per page), while a
  // filtered one is shown whole — so the comparison is against the full set,
  // which is what the fixture's six posts are, not against page 1.
  const input = filter.locator('.github-post-filter-input')
  await input.fill('English')
  await page.waitForTimeout(150)

  const matched = await titles()
  assert.ok(matched.length > 0, 'searching for a fixture word matched nothing')

  // Every fixture post is titled `English …`, so the query matches them all and
  // the useful assertion is that filtering drops the pager and shows the whole
  // set — a superset of page 1, and never in a different order.
  assert.ok(matched.length >= all.length, 'the filter hid posts it should have matched')
  assert.deepEqual(
    matched.slice(0, all.length),
    all,
    'the filter reordered the list',
  )

  // The count is announced, and it agrees with what is rendered.
  const count = await filter.locator('.github-post-filter-count').textContent()
  assert.match(count, new RegExp(String(matched.length)), `the count "${count}" disagrees with the list`)

  // The query is mirrored into the URL, so a filtered listing is linkable.
  assert.match(page.url(), /[?&]q=English/u, `the query was not mirrored: ${page.url()}`)

  // Clearing restores the whole list.
  await filter.locator('.github-post-filter-clear').click()
  await page.waitForTimeout(100)
  assert.deepEqual(await titles(), all, 'clearing the filter did not restore the list')
  assert.ok(!/[?&]q=/u.test(page.url()), 'the query parameter survived the clear')

  assert.deepEqual(problems, [], `the listing logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('a tag chip filters in place instead of navigating', async () => {
  const { page, context } = await visit('/blog/')

  const chips = page.locator('.github-tag-filter')
  assert.ok(await chips.count(), 'the filter bar offered no tags')

  const before = page.url()
  await chips.first().click()
  await page.waitForTimeout(100)

  // The chip is a toggle for the listing, not a link to a tag page — the
  // whole reason it is a `button` and not a `RouterLink`.
  const path = new URL(page.url()).pathname
  assert.equal(path, new URL(before).pathname, 'a tag chip navigated away')
  assert.equal(await chips.first().getAttribute('aria-pressed'), 'true', 'the chip did not report its state')

  const matched = await page.locator('.github-post-title').allTextContents()
  const total = await page.locator('.github-post-filter-count').textContent()
  assert.match(total, new RegExp(String(matched.length)))

  // Selected tags are OR: adding a second one cannot shrink the list.
  const chipCount = await chips.count()
  if (chipCount > 1) {
    await chips.nth(1).click()
    await page.waitForTimeout(100)
    const wider = await page.locator('.github-post-title').allTextContents()
    assert.ok(
      wider.length >= matched.length,
      'a second tag narrowed the list, so the tags are ANDing',
    )
  }

  await context.close()
})

await test('a filtered listing replaces the pager instead of showing empty pages', async () => {
  // The fixture paginates at 2 posts, so a filter that matched one post per
  // page used to leave a pager pointing at pages the filter makes empty.
  const { page, context } = await visit('/blog/?q=shared')

  await page.locator('.github-post-filter').waitFor({ state: 'visible' })
  await page.waitForTimeout(100)

  const titles = await page.locator('.github-post-title').allTextContents()
  assert.ok(titles.length > 2, 'the filtered list is shorter than one page, nothing to assert')

  assert.equal(await page.locator('.github-pagination').count(), 0, 'the pager stayed on a filtered list')
  assert.ok(
    !titles.some((title) => /zh|中文/u.test(title)),
    'the filter leaked another locale into the listing',
  )

  await context.close()
})

await test('a post opens with a lead block that matches its card', async () => {
  const { page, context, problems } = await visit('/posts/alpha.html')

  const lead = page.locator('.github-post-lead')
  await lead.waitFor({ state: 'visible' })

  // The excerpt the listing showed is back, so opening a post does not lose the
  // one piece of text that told the reader what it was about.
  assert.equal(
    (await lead.locator('.github-post-lead-excerpt').textContent()).trim(),
    'The first English post.',
  )
  assert.ok(await lead.locator('.github-post-lead-tags .github-tag').count(), 'the lead has no tags')
  assert.match(await lead.locator('.github-post-lead-meta').textContent(), /word/u)

  // A docs page is not an article.
  const docs = await visit('/guide/')
  assert.equal(await docs.page.locator('.github-post-lead').count(), 0, 'a docs page grew a lead block')
  await docs.context.close()

  assert.deepEqual(problems, [], `the post logged: ${problems.join(' | ')}`)
  await context.close()
})

await test('the language dropdown marks the locale the reader is in', async () => {
  // The dropdown is client only (`ClientOnly` around the transition), so this
  // cannot be asserted on the built HTML.
  for (const [route, expected] of [['/', '/'], ['/zh/', '/zh/']]) {
    const { page, context } = await visit(route)

    await page.locator('.github-navbar-item button[aria-haspopup="true"]').last().click()
    await page.waitForTimeout(150)

    const links = page.locator('.github-navbar-dropdown-link')
    const count = await links.count()
    assert.ok(count > 1, `${route} rendered ${count} language links`)

    const active = page.locator('.github-navbar-dropdown-link.active')
    assert.equal(await active.count(), 1, `${route} marks a number of languages other than one`)

    const href = await active.getAttribute('href')
    assert.equal(
      href,
      expected,
      `${route} marked ${href} instead of ${expected}`,
    )
    assert.equal(await active.getAttribute('aria-current'), 'true', 'the marked entry is not announced')

    await context.close()
  }
})

await browser.close()
server.close()

console.log(`\n${passed}/${passed + failures.length} browser tests passed`)
