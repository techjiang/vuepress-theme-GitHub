import { normalizeRoutePath } from './resolveSidebarItems.js'

/**
 * Previous / next post in the current locale's blog order.
 *
 * A blog post has no sidebar, so `resolvePageNav` finds nothing and the reader
 * would get VuePress's global page collection order — which interleaves every
 * locale and every non-post page, so "next" on a post could lead to a guide or
 * to another language. The order a blog reader expects is the one the listing
 * shows: sticky first, then newest first. The caller passes that list already
 * sorted (`usePosts`), and this walks it — a second sort here would be a second
 * source of truth that could disagree with the listing.
 *
 * "Next" is the post below the current one in listing order (older), "previous"
 * is the post above it (newer): the buttons point where the reader came from
 * and where they are going.
 *
 * Kept free of any Vue or VuePress import so the rule can be unit tested without
 * booting an app — `useBlogPostNav` is the thin reactive wrapper around it.
 *
 * @param {string} routePath route of the post being read
 * @param {Array<{path: string, title?: string}>} posts posts of the locale,
 *   already in listing order
 * @returns {{ prev: {text: string, link: string} | null, next: {text: string, link: string} | null, isPost: boolean }}
 */
export const resolveBlogPostNav = (routePath, posts = []) => {
  const current = normalizeRoutePath(routePath)
  const index = posts.findIndex((post) => normalizeRoutePath(post.path) === current)

  if (index === -1) return { prev: null, next: null, isPost: false }

  const serialize = (post) => (post ? { text: post.title ?? post.path, link: post.path } : null)

  return {
    prev: serialize(posts[index - 1]),
    next: serialize(posts[index + 1]),
    isPost: true,
  }
}
