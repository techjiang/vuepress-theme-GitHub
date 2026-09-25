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

/**
 * Route of a tag archive inside `localePath`.
 *
 * `tagsPath` is written per locale (`/blog/tags/` for the root, `/zh/blog/tags/`
 * for a nested one) and is already locale relative, so the locale prefix must
 * not be prepended twice — a post listed *inside* `/zh/` used to build its tag
 * links from the root locale's options and 404.
 *
 * @param {string} tagsPath e.g. `/blog/tags/`
 * @param {string} slug slugified tag name
 * @param {string} [localePath] e.g. `/zh/`
 */
export const resolveTagPath = (tagsPath, slug, localePath) => {
  const base = `${String(tagsPath ?? '/blog/tags/').replace(/\/$/u, '')}/`

  // The path already carries its locale prefix; only prefix when it does not.
  if (!localePath || localePath === '/' || base.startsWith(localePath)) {
    return `${base}${slug}/`
  }

  return `${localePath}${base.replace(/^\//u, '')}${slug}/`
}
