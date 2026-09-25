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
      readingTime: estimateReadingTime(page),
      lang: page.lang,
    }))
}

/**
 * Rough reading time, in whole minutes.
 *
 * Computed on the Node side because the client only receives the aggregated
 * payload, and the markdown body is not part of it. The counts are the usual
 * rough figures: 200 words per minute, CJK counted per character.
 *
 * @param {import('vuepress').Page} page
 * @returns {number} minutes, at least 1 for a page with any text
 */
/** Strips a leading/trailing slash so two folder spellings compare equal. */
const trimSlashes = (value) => String(value ?? '').replace(/^\/+|\/+$/gu, '')

/**
 * Whether two `postsDir` values point at the same folder.
 *
 * A nested locale may intentionally keep its posts beside the root locale's
 * (`postsDir: 'posts'` at the top level and `postsDir: 'posts'` again under
 * `/zh/`), but pointing both at the *same* directory is almost always a typo:
 * the two locales then list each other's posts and each generates an archive
 * for the other's tags. That is reported as a warning instead of failing the
 * build, because a single shared posts folder is a legitimate, if unusual,
 * setup.
 *
 * @param {string} a
 * @param {string} b
 */
export const collidesWith = (a, b) => Boolean(a) && trimSlashes(a) === trimSlashes(b)

export const estimateReadingTime = (page) => {
  const body = page.contentRendered ?? page.content ?? ''
  const text = String(body)
    // Fenced code is not prose, but a page that is mostly code still takes time
    // to read; it is counted as words rather than skipped.
    .replace(/<pre[\s\S]*?<\/pre>/gu, (block) => block.replace(/<[^>]*>/gu, ' '))
    .replace(/<[^>]*>/gu, ' ')

  const cjk = (text.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu) ?? []).length
  const words = (text.replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu, ' ')
    .match(/[A-Za-z0-9][A-Za-z0-9'’-]*/gu) ?? []).length

  const minutes = Math.ceil(words / 200 + cjk / 400)

  return minutes > 0 ? minutes : 0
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
