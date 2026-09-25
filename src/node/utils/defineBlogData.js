import { collectPosts, resolvePostsDir } from './collectPosts.js'
import { assignTagSlugs } from './slugify.js'

/**
 * Feed the article list to the client.
 *
 * The client only receives the current page plus the route table, so anything
 * that has to be aggregated across pages (the post list, the tag counts) is
 * computed on the Node side and injected as a constant.
 *
 * The payload spans every locale: it is injected once for the whole site, and
 * the client selects the posts of the locale it is rendering (see `usePosts` in
 * `client/composables/useBlog.js`). Each locale's `postsDir` is therefore
 * resolved against its own folder, which is what lets `/zh/` keep its posts in
 * `zh/posts/` while the root locale uses `posts/`.
 *
 * @param {import('vuepress').App} app
 * @param {Record<string, any>} localeOptions all resolved locale options
 */
export const defineBlogData = (app, localeOptions) => {
  const root = localeOptions.locales?.['/'] ?? localeOptions

  // `blog: false` on the root locale disables the blog for the whole site.
  if (root.blog === false) {
    return { __GITHUB_BLOG__: { enabled: false, posts: [] } }
  }

  const blog = root.blog ?? {}

  const byLocale = Object.entries(localeOptions.locales ?? { '/': root })
    .filter(([, options]) => options.blog !== false && options.blog)
    .map(([localePath, options]) => [
      localePath,
      collectPosts(app, {
        ...options.blog,
        postsDir: resolvePostsDir(options.blog.postsDir ?? 'posts', localePath),
      }),
    ])

  // Tag slugs are unique *per locale*: the tag index, the post cards and the
  // generated archives all resolve a tag through this one map, so two tags can
  // never be assigned the same route and silently share an archive.
  const tagSlugs = {}
  for (const [localePath, posts] of byLocale) {
    tagSlugs[localePath] = Object.fromEntries(
      assignTagSlugs([...new Set(posts.flatMap((post) => post.tags))]),
    )
  }

  const posts = byLocale.flatMap(([, localePosts]) =>
    localePosts.map((post) => ({
      ...post,
      // Resolved here, once, so the client only ever looks the slug up instead
      // of recomputing the rule (and drifting from the generated folder).
      tagSlugs: post.tags.map((tag) => tagSlugs[localeOfLocale(localeOptions, post.path)]?.[tag] ?? ''),
    })),
  )

  return {
    __GITHUB_BLOG__: {
      enabled: true,
      posts,
      tagSlugs,
      // The client needs to know which prefixes exist to tell a root-locale post
      // from a nested one; both start with `/`.
      localePaths: Object.keys(localeOptions.locales ?? { '/': root }).sort(),

      postsPath: `${(blog.postsPath ?? '/blog/').replace(/\/$/u, '')}/`,
      tagsPath: `${(blog.tagsPath ?? '/blog/tags/').replace(/\/$/u, '')}/`,
      archivesPath: `${(blog.archivesPath ?? '/blog/archives/').replace(/\/$/u, '')}/`,
      perPage: Math.max(1, Number(blog.perPage ?? 12) || 1),
      pagination: blog.pagination !== false,
    },
  }
}

/**
 * Which locale a post belongs to, by the same longest-prefix rule the client
 * uses (see `client/utils/localeOf.js`).
 *
 * The client needs the slug map of a post's own locale, and a post's path is the
 * only thing that survives into the payload, so the lookup is done with the
 * identical rule on both sides.
 */
const localeOfLocale = (localeOptions, path) =>
  Object.keys(localeOptions.locales ?? { '/': localeOptions })
    .filter((prefix) => prefix === '/' || path.startsWith(prefix))
    .sort((a, b) => b.length - a.length)[0] ?? '/'
