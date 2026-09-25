import { createPage } from '@vuepress/core'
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

  const postsDir = blog.postsDir ?? 'posts'
  const postsPath = `${(blog.postsPath ?? '/blog/').replace(/\/$/u, '')}/`
  const tagsPath = `${(blog.tagsPath ?? '/blog/tags/').replace(/\/$/u, '')}/`
  const archivesPath = `${(blog.archivesPath ?? '/blog/archives/').replace(/\/$/u, '')}/`

  const posts = app.pages
    .filter((page) => (page.filePathRelative ?? '').startsWith(`${postsDir}/`))
    .filter((page) => page.frontmatter?.blog !== false && page.frontmatter?.home !== true)
    .map((page) => ({
      tags: normalizeList(page.frontmatter?.tags),
    }))

  const created = []

  const make = async (path, title, frontmatter) => {
    created.push(
      await createPage(app, {
        path,
        title,
        content: '',
        frontmatter: {
          title: undefined,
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
  const perPage = Number(blog.perPage ?? 12)
  const totalPages =
    blog.pagination === false ? 1 : Math.max(1, Math.ceil(posts.length / perPage))

  for (let index = 1; index <= totalPages; index += 1) {
    await make(index === 1 ? postsPath : `${postsPath}page/${index}/`, blog.title ?? 'Blog', {
      blogView: 'blog',
      page: index,
      perPage,
    })
  }

  // 2. One listing per tag.
  const tags = new Set()
  for (const post of posts) {
    for (const tag of post.tags) tags.add(tag)
  }

  for (const tag of tags) {
    await make(`${tagsPath}${slugify(tag)}/`, tag, { blogView: 'tag' })
  }

  // 3. Tag index.
  await make(tagsPath, blog.allTags ?? 'All tags', { blogView: 'tags' })

  // 4. Archives.
  await make(archivesPath, blog.archives ?? 'Archives', { blogView: 'archives' })

  app.pages.push(...created)

  if (app.env.isDebug) {
    console.log(
      `blog: generated ${created.length} page(s) from ${posts.length} post(s) (${tags.size} tag(s))`,
    )
  }
}

const normalizeList = (value) => {
  if (!value) return []
  return (Array.isArray(value) ? value : [value]).map(String)
}
