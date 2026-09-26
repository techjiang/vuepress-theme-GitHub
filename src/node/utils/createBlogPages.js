import { createPage } from '@vuepress/core'
import { resolveLocalePath } from 'vuepress/shared'
import { collectPosts, resolvePostsDir } from './collectPosts.js'
import { assignTagSlugs } from './slugify.js'

/**
 * Generate the blog presentation pages: the index (plus its pagination), the
 * per-tag listings (plus *their* pagination), the tag index and the archives.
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
  const tagsBase = tagsPath(blog)
  const archivesBase = archivesPath(blog)

  // The other locales generate their own blog pages, so the root locale must
  // only aggregate the posts that actually belong to it. Without this filter a
  // post from `/zh/posts/` shows up in the English listing, in the English tag
  // archives, and its tag gets an English archive page.
  // `localePath` is what `app.options.locales` is keyed by, and it is also what
  // makes `postsDir` relative to the locale folder rather than the source root —
  // `posts` under `/zh/` means `zh/posts/`.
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
          // Every generated page otherwise falls back to the site description,
          // so `/blog/`, every tag page and the archives all advertised the same
          // sentence to a search engine *and* to every social card. Deriving it
          // from the page's own heading keeps them distinguishable.
          description: blogDescription(title, blogTitle),
          ...frontmatter,
        },
      }),
    )
  }

  const perPage = Math.max(1, Number(blog.perPage ?? 12) || 1)
  const paginate = blog.pagination !== false
  const blogTitle = blog.title ?? 'Blog'
  const blogIntro = String(blog.intro ?? '')
  // `totalPages` for a list of `count` entries, mirroring the client side view
  // one for one. Both sides have to agree, or a page links to a route the build
  // never created (or the last page becomes unreachable).
  const pageCount = (count) => (paginate ? Math.max(1, Math.ceil(count / perPage)) : 1)

  /**
   * Create a paginated listing: page 1 at `base`, page N at `base/page/N/`.
   *
   * `base` is already locale aware, so nothing here has to know where the
   * locale prefix ends.
   */
  const makeListing = async (base, title, view, count, extra = {}) => {
    const total = pageCount(count)

    for (let page = 1; page <= total; page += 1) {
      await make(page === 1 ? base : `${base}page/${page}/`, title, {
        blogView: view,
        page,
        perPage,
        ...extra,
      })
    }
  }

  // 1. Blog index, plus one page per chunk when pagination is on.
  await makeListing(postsPath, blogTitle, 'blog', posts.length, {
    description: blogDescription(blogTitle, blogTitle, blogIntro),
  })

  // 2. One listing per tag, in a stable order, paginated like the index.
  //
  // Slugs come from `assignTagSlugs`, the same helper the client payload uses,
  // so the folder names here and the links on a post card are the same string
  // by construction rather than by two implementations agreeing.
  const tags = [...new Set(posts.flatMap((post) => post.tags))].sort((a, b) =>
    a.localeCompare(b),
  )
  const slugs = assignTagSlugs(tags)

  for (const tag of tags) {
    const count = posts.filter((post) => post.tags.includes(tag)).length
    await makeListing(`${tagsBase}${slugs.get(tag)}/`, tag, 'tag', count)
  }

  // 3. Tag index.
  await make(tagsBase, blog.allTags ?? 'All tags', { blogView: 'tags' })

  // 4. Archives.
  await make(archivesBase, blog.archives ?? 'Archives', { blogView: 'archives' })

  app.pages.push(...created)

  app.env.isDebug &&
    console.log(
      `blog: generated ${created.length} page(s) from ${posts.length} post(s) (${tags.size} tag(s))`,
    )
}

/**
 * Description of a generated listing.
 *
 * Built from the page's own title rather than left to fall back to the site
 * description: the tag pages, the paginated listings and the archives are all
 * separate pages and each needs a description of its own, or a crawler (and
 * every link preview) sees one repeated sentence for a dozen URLs.
 *
 * The blog index is the one page whose title *is* the blog title, so appending
 * it would read `博客 - 博客`. Its own intro makes a better description, and
 * there is nothing else to distinguish it from the tag index.
 *
 * @param {string} title
 * @param {string} blogTitle title of the blog the page belongs to
 * @param {string} [intro] the blog's own intro paragraph
 */
export const blogDescription = (title, blogTitle, intro) => {
  if (title === blogTitle) return intro ? `${title} - ${intro}` : title
  return `${title} - ${blogTitle}`
}

const withSlash = (value, fallback) => `${String(value ?? fallback).replace(/\/$/u, '')}/`
const tagsPath = (blog) => withSlash(blog.tagsPath, '/blog/tags/')
const archivesPath = (blog) => withSlash(blog.archivesPath, '/blog/archives/')
