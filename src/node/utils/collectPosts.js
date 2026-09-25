/**
 * Collect the blog posts of the site.
 *
 * Both page generation (`createBlogPages`) and the client payload
 * (`defineBlogData`) need the exact same list, so it is resolved once here.
 * Two separate filters used to mean the aggregated blog data and the generated
 * archive pages could disagree about what a post is.
 *
 * @param {import('vuepress').App} app
 * @param {Record<string, any>} blog resolved blog options
 */
export const isPostPage = (page, postsDir) => {
  const filePathRelative = page.filePathRelative ?? ''
  if (!filePathRelative.startsWith(`${postsDir}/`)) return false

  const frontmatter = page.frontmatter ?? {}
  // `blog: false` opts a file out; `home: true` marks the landing page, and a
  // landing page that happens to live under the posts folder is still not a
  // post. `blogView` marks the pages this theme generates, so they can never be
  // collected as posts on a rebuild.
  return (
    frontmatter.blog !== false &&
    frontmatter.home !== true &&
    frontmatter.blogView === undefined
  )
}

/**
 * Resolve the posts folder of a locale.
 *
 * `postsDir` is written relative to the locale folder, which is what a reader
 * expects from the docs (`postsDir: 'posts'` under `/zh/` means `zh/posts/`).
 * The configured value is only used verbatim for the root locale.
 *
 * @param {string} postsDir
 * @param {string} localePath e.g. `/` or `/zh/`
 */
export const resolvePostsDir = (postsDir, localePath) => {
  if (!localePath || localePath === '/') return postsDir
  return `${localePath.replace(/^\/|\/$/gu, '')}/${postsDir}`
}

export const collectPosts = (app, blog) => {
  const postsDir = blog?.postsDir ?? 'posts'

  return app.pages
    .filter((page) => isPostPage(page, postsDir))
    .map((page) => ({
      path: page.path,
      title: page.title ?? page.frontmatter?.title ?? page.path,
      date: toTimestamp(page.frontmatter?.date),
      tags: normalizeList(page.frontmatter?.tags),
      excerpt: toPlainText(page.frontmatter?.excerpt),
      sticky: normalizeSticky(page.frontmatter?.sticky),
      lang: page.lang,
    }))
}

/** Timestamps stay numeric so sorting is identical on the server and client. */
export const toTimestamp = (value) => {
  if (value === undefined || value === null || value === '') return 0
  if (value instanceof Date) return value.getTime()

  const parsed = new Date(value).getTime()
  return Number.isNaN(parsed) ? 0 : parsed
}

// `sticky: true` pins at the top in the original order, a number sorts.
// Coercing to a single number keeps the client comparator trivial and makes
// the value safe to serialise into the page payload.
export const normalizeSticky = (value) => {
  if (value === true) return 1
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value !== '' && !Number.isNaN(Number(value))) return Number(value)
  return 0
}

const normalizeList = (value) => {
  if (!value) return []
  return (Array.isArray(value) ? value : [value]).map(String)
}

/**
 * Frontmatter excerpts are authored as plain text but YAML happily accepts
 * markdown or HTML. Reduce it to text once, on the Node side, instead of
 * shipping markup to the client only to strip it there.
 */
const toPlainText = (value) => {
  if (value === undefined || value === null) return ''
  return String(value)
    .replace(/<[^>]*>/gu, '')
    .replace(/\s+/gu, ' ')
    .trim()
}
