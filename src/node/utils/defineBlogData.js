/**
 * Feed the article list to the client.
 *
 * The client only receives the current page plus the route table, so anything
 * that has to be aggregated across pages (the post list, the tag counts) is
 * computed on the Node side and injected as a constant.
 *
 * @param {import('vuepress').App} app
 * @param {Record<string, any>} themeLocaleData resolved root locale options
 */
export const defineBlogData = (app, themeLocaleData) => {
  const blog = themeLocaleData.blog ?? {}

  if (themeLocaleData.blog === false) return { __GITHUB_BLOG__: { enabled: false } }

  const postsDir = blog.postsDir ?? 'posts'
  const postsPath = `${(blog.postsPath ?? '/blog/').replace(/\/$/u, '')}/`
  const tagsPath = `${(blog.tagsPath ?? '/blog/tags/').replace(/\/$/u, '')}/`
  const archivesPath = `${(blog.archivesPath ?? '/blog/archives/').replace(/\/$/u, '')}/`

  const posts = app.pages
    .filter((page) => (page.filePathRelative ?? '').startsWith(`${postsDir}/`))
    .filter((page) => page.frontmatter?.blog !== false)
    .map((page) => ({
      path: page.path,
      title: page.title ?? page.frontmatter?.title ?? page.path,
      date: page.frontmatter?.date ? new Date(page.frontmatter.date).getTime() : 0,
      tags: normalizeList(page.frontmatter?.tags),
      excerpt: page.frontmatter?.excerpt ?? '',
      sticky: page.frontmatter?.sticky ?? false,
      lang: page.lang,
    }))

  return {
    __GITHUB_BLOG__: {
      enabled: true,
      posts,
      postsPath,
      tagsPath,
      archivesPath,
      perPage: Number(blog.perPage ?? 12),
      pagination: blog.pagination !== false,
    },
  }
}

const normalizeList = (value) => {
  if (!value) return []
  return (Array.isArray(value) ? value : [value]).map(String)
}
