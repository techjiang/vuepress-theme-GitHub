/**
 * Which locale a route belongs to.
 *
 * The client payload carries every locale's posts, so each listing has to keep
 * only its own. A post only belongs to a locale when its path is *inside* that
 * locale's prefix: `/zh/posts/a.html` is Chinese, `/posts/a.html` is not — even
 * though both start with `/`. The longest matching prefix wins, which is the
 * same rule VuePress uses to resolve a page's locale.
 *
 * @param {string} path route path
 * @param {string[]} localePaths locale prefixes, e.g. `['/', '/zh/']`
 * @returns {string} the owning locale prefix
 */
export const localeOf = (path, localePaths = ['/']) => {
  const matches = localePaths
    .filter((prefix) => prefix === '/' || path.startsWith(prefix))
    .sort((a, b) => b.length - a.length)

  return matches[0] ?? '/'
}
