import { inferRoutePath } from 'vuepress/shared'

/**
 * Turn a navbar/sidebar link into a usable route.
 *
 * Links are written the way VuePress documents them — `/guide/`, `/guide/a.md`
 * or even `/guide/README.md` — and the router wants the route of the *rendered*
 * page. That transform already exists (`inferRoutePath`), and it is what
 * VuePress itself uses, so it is reused here instead of being re-implemented:
 * a hand written rule misses the `README.md` / `index.md` cases, which resolve
 * to the directory route (`/guide/README.md` is `/guide/`, not
 * `/guide/README.html`) and a wrong guess here links to a page nobody
 * generated.
 *
 * The one place this deliberately deviates: a bare `/guide` has no extension,
 * so `inferRoutePath` reads it as a file (`/guide.html`) while authors almost
 * always mean the section. A trailing slash is added for that shape, and the
 * `.html` form stays reachable because `/guide.html` keeps its extension.
 *
 * @param {string} link
 * @param {string} [routeLocale] e.g. `/zh/`, when the link was written inside a
 * nested locale
 * @returns {string}
 */
export const resolveHref = (link, routeLocale) => {
  if (!link) return ''

  // External links, anchors and protocol relative URLs are already usable.
  if (/^[a-z][a-z0-9+.-]*:/iu.test(link) || link.startsWith('//')) return link

  const [pathPart, hash = ''] = link.split(/(?=[#?])/u)

  // `#anchor`, `?query` and relative links (`page#anchor`) carry no route to
  // normalise. Running them through the path resolver would produce
  // `#anchor/` / `page/#anchor`, which lands nowhere.
  if (!pathPart || !pathPart.startsWith('/')) return pathPart + hash

  // `/guide` has no extension, so `inferRoutePath` reads it as a file
  // (`/guide.html`) while the author means the section. That synthesized
  // extension is dropped and a trailing slash added; an explicit `/guide.html`
  // keeps its extension.
  const isDirectory = !/\.[a-z0-9]+$/iu.test(pathPart) || pathPart.endsWith('/')

  const prefix = localePrefix(routeLocale)
  // A link written inside a nested locale is usually relative to that locale,
  // so it is prefixed *before* the route shape is inferred. Applying the prefix
  // afterwards moved the locale *inside* the path (`/guide/zh/` instead of
  // `/zh/guide/`), and the prefix was only kept out of `/zh/...` links that
  // already had it — anything else under `/zh/` navigated out of the locale.
  const source =
    prefix && !pathPart.startsWith(prefix)
      ? `${prefix}${pathPart.replace(/^\//u, '')}`
      : pathPart

  let path = inferRoutePath(source)
  if (!path.startsWith('/')) path = `/${path}`

  if (isDirectory && !path.endsWith('/')) {
    path = `${path.replace(/\.html$/iu, '')}/`
  }

  return path + hash
}

/** Normalise a locale path into a usable prefix (`/zh/` → `/zh/`, `/` → ''). */
const localePrefix = (routeLocale) => {
  if (!routeLocale || routeLocale === '/') return ''
  const trimmed = String(routeLocale).replace(/^\/|\/$/gu, '')
  return trimmed ? `/${trimmed}/` : ''
}
