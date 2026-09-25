/**
 * Turn a navbar/sidebar link into a usable href.
 *
 * Links are written the way VuePress documents them (`/guide/`, `/guide/a.md`,
 * `/guide/a.html`); the router wants the route path of the *rendered* page, so
 * markdown and directory links get normalised here.
 *
 * @param {string} link
 * @param {string} [routeLocale]
 * @returns {string}
 */
export const resolveHref = (link, routeLocale) => {
  if (!link) return ''

  // External links, anchors and absolute URLs are already usable.
  if (/^[a-z][a-z0-9+.-]*:/iu.test(link) || link.startsWith('//')) return link

  const [pathPart, hash = ''] = link.split(/(?=[#?])/u)
  let path = pathPart

  if (path.endsWith('.md')) {
    path = path.replace(/\.md$/u, '.html')
  } else if (path.length > 1 && !path.endsWith('/') && !/\.[a-z0-9]+$/iu.test(path)) {
    path = `${path}/`
  }

  if (routeLocale && routeLocale !== '/' && path.startsWith('/') && !path.startsWith(routeLocale)) {
    // Keep links inside the language folder they were written in; a bare `/`
    // link in a translated page should stay in that language.
    path = path === '/' ? routeLocale : `${routeLocale.replace(/\/$/u, '')}${path}`
  }

  return path + hash
}
