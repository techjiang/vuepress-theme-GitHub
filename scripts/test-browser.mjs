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
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { chromium } from 'playwright'

const DIST = resolve('test/i18n/docs/.vuepress/dist')

if (!existsSync(DIST)) {
  console.error('build the fixture first: npx vuepress build test/i18n/docs')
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
const visit = async (route, { width = 1600, height = 900, storage } = {}) => {
  const context = await browser.newContext({ viewport: { width, height } })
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
    ['First section', 'Second section'],
  )

  // The anchors must point at ids that exist, or the link scrolls nowhere.
  for (const id of ['first-section', 'second-section']) {
    assert.ok(await page.locator(`#${id}`).count(), `missing heading id #${id}`)
  }

  await context.close()
})

await test('the table of contents highlights the heading in view', async () => {
  const { page, context } = await visit('/guide/')

  await page.locator('#second-section').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)

  const active = page.locator('.github-toc-item.active a')
  await active.waitFor({ state: 'visible' })
  assert.match(await active.textContent(), /Second section/u)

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

await test('no route overflows horizontally at any common width', async () => {
  for (const width of [360, 420, 768, 1024, 1440, 1920]) {
    for (const route of ['/', '/guide/', '/blog/', '/zh/', '/zh/blog/']) {
      const { page, context } = await visit(route, { width })
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      assert.ok(overflow <= 1, `${route} overflows by ${overflow}px at ${width}px`)
      await context.close()
    }
  }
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

  // The result has to lead somewhere the build actually created.
  const href = await records.first().locator('a').first().getAttribute('href')
  const { page: target, context: targetContext } = await visit(href.replace(/^https?:\/\/[^/]+/u, ''))
  assert.ok(await target.locator('#first-section').count(), `search result ${href} is not a real page`)
  await targetContext.close()

  await context.close()
})

await test('the table of contents is absent when the page switches it off', async () => {
  // The blog has no markdown headings, so there is nothing to list.
  const { page, context } = await visit('/blog/')
  assert.equal(await page.locator('.github-toc').count(), 0)
  await context.close()
})

await browser.close()
server.close()

console.log(`\n${passed}/${passed + failures.length} browser tests passed`)
