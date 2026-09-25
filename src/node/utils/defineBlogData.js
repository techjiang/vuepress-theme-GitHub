import { collectPosts, resolvePostsDir } from './collectPosts.js'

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

  const posts = Object.entries(localeOptions.locales ?? { '/': root })
    .filter(([, options]) => options.blog !== false && options.blog)
    .flatMap(([localePath, options]) =>
      collectPosts(app, {
        ...options.blog,
        postsDir: resolvePostsDir(options.blog.postsDir ?? 'posts', localePath),
      }),
    )

  return {
    __GITHUB_BLOG__: {
      enabled: true,
      posts,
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
