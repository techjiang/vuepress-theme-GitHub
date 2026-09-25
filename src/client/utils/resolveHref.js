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
 * @param {string} [routeLocale]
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

  let path = inferRoutePath(pathPart)
  if (!path.startsWith('/')) path = `/${path}`

  if (isDirectory && !path.endsWith('/')) {
    path = `${path.replace(/\.html$/iu, '')}/`
  }

  if (routeLocale && routeLocale !== '/' && !path.startsWith(routeLocale)) {
    // Keep links inside the language folder they were written in; a bare `/`
    // link in a translated page should stay in that language.
    path = path === '/' ? routeLocale : `/${routeLocale.replace(/^\/|\/$/gu, '')}${path}`
  }

  return path + hash
}
