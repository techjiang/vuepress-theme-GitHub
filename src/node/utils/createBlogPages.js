import { createPage } from '@vuepress/core'
import { resolveLocalePath } from 'vuepress/shared'
import { collectPosts, resolvePostsDir } from './collectPosts.js'
import { slugify } from './slugify.js'

/**
 * Generate the blog presentation pages: the index (plus its pagination), the
 * per-tag listings, the tag index and the archives.
 *
 * Posts themselves are plain markdown; these pages only aggregate them, which
 * is why they are generated instead of asking the author to maintain them.
 *
 * `createPage` builds a page but does not register it, so the result is pushed
 * into `app.pages` — without that the routes never reach the client router.
 *
 * @param {import('vuepress').App} app
 * @param {Record<string, any>} themeLocaleData resolved root locale options
 */
export const createBlogPages = async (app, themeLocaleData) => {
  const blog = themeLocaleData.blog

  if (themeLocaleData.blog === false || !blog) return

  const postsPath = `${(blog.postsPath ?? '/blog/').replace(/\/$/u, '')}/`

  // The other locales generate their own blog pages, so the root locale must
  // only aggregate the posts that actually belong to it. Without this filter a
  // post from `/zh/posts/` shows up in the English listing, in the English tag
  // archives, and its tag gets an English archive page.
  // Only the posts that belong to *this* locale: without the filter every
  // locale's listing shows the root posts and generates an archive for the root
  // tags. `localePath` is what `app.options.locales` is keyed by, and it is also
  // what makes `postsDir` relative to the locale folder rather than the source
  // root — `posts` under `/zh/` means `zh/posts/`.
  const localePath = resolveLocalePath(app.options.locales, postsPath)
  const postsDir = resolvePostsDir(blog.postsDir ?? 'posts', localePath)
  const posts = collectPosts(app, { ...blog, postsDir })

  const created = []

  const make = async (path, title, frontmatter) => {
    created.push(
      await createPage(app, {
        path,
        title,
        content: '',
        frontmatter: {
          // The title has to stay in the frontmatter: the page data only carries
          // the markdown extracted title, and a generated page has no markdown,
          // so dropping it here leaves the view with nothing to render.
          title,
          index: false,
          blog: true,
          // `blogView` drives the shell in `Layout`; `layout` has to stay
          // `Layout` so VuePress can resolve a registered layout component.
          layout: 'Layout',
          ...frontmatter,
        },
      }),
    )
  }

  // 1. Blog index, plus one page per chunk when pagination is on.
  const perPage = Math.max(1, Number(blog.perPage ?? 12) || 1)
  const totalPages =
    blog.pagination === false ? 1 : Math.max(1, Math.ceil(posts.length / perPage))

  for (let index = 1; index <= totalPages; index += 1) {
    await make(index === 1 ? postsPath : `${postsPath}page/${index}/`, blog.title ?? 'Blog', {
      blogView: 'blog',
      page: index,
      perPage,
    })
  }

  // 2. One listing per tag, in a stable order.
  const tags = new Set()
  for (const post of posts) {
    for (const tag of post.tags) tags.add(tag)
  }

  for (const tag of [...tags].sort((a, b) => a.localeCompare(b))) {
    await make(`${tagsPath(blog)}${slugify(tag)}/`, tag, { blogView: 'tag' })
  }

  // 3. Tag index.
  await make(tagsPath(blog), blog.allTags ?? 'All tags', { blogView: 'tags' })

  // 4. Archives.
  await make(archivesPath(blog), blog.archives ?? 'Archives', { blogView: 'archives' })

  app.pages.push(...created)

  app.env.isDebug &&
    console.log(
      `blog: generated ${created.length} page(s) from ${posts.length} post(s) (${tags.size} tag(s))`,
    )
}

const tagsPath = (blog) => `${(blog.tagsPath ?? '/blog/tags/').replace(/\/$/u, '')}/`
const archivesPath = (blog) => `${(blog.archivesPath ?? '/blog/archives/').replace(/\/$/u, '')}/`
