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
    .map((page) => {
      const { minutes, words } = estimateReadingTime(page)

      return {
        path: page.path,
        title: page.title ?? page.frontmatter?.title ?? page.path,
        date: toTimestamp(page.frontmatter?.date),
        tags: normalizeList(page.frontmatter?.tags),
        excerpt: toPlainText(page.frontmatter?.excerpt),
        // A cover image turns a listing into a card grid. `cover` is the
        // documented key; `image` is accepted because that is what most themes
        // call it, and a site migrating here should not have to rename it.
        cover: toPlainText(page.frontmatter?.cover ?? page.frontmatter?.image ?? ''),
        sticky: normalizeSticky(page.frontmatter?.sticky),
        readingTime: minutes,
        words,
        lang: page.lang,
      }
    })
}

/**
 * Rough reading time, in whole minutes, plus the word count it was derived from.
 *
 * Computed on the Node side because the client only receives the aggregated
 * payload, and the markdown body is not part of it. The counts are the usual
 * rough figures: 200 words per minute, CJK counted per character.
 *
 * The word count is returned alongside the minutes because a post card wants to
 * show it, and recomputing it on the client is impossible — the body is not in
 * the payload. Both numbers therefore come from the same pass, so a card can
 * never disagree with the reading time next to it.
 *
 * @param {import('vuepress').Page} page
 * @returns {{ minutes: number, words: number }} minutes is `0` for an empty page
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
    // Text nodes only: a tag can *contain* an entity (`href="?a=1&amp;b=2"`), and
    // decoding the markup before stripping it would count the attribute value as
    // prose. Comments and `script`/`style` bodies are dropped with it.
    .replace(/<script[\s\S]*?<\/script>/giu, ' ')
    .replace(/<style[\s\S]*?<\/style>/giu, ' ')
    // Entities inside the remaining text: `&#8203;` is a zero width space and
    // must not be counted at all, and `&amp;` is one character rather than five
    // letters of "amp". An unrecognised entity becomes a space, which keeps a
    // decorative `&nbsp;` out of the count instead of counting its name.
    .replace(/(^|>)([^<]*)(?=<|$)/gu, (_match, lead, inner) => `${lead}${decodeEntities(inner)}`)
    .replace(/<[^>]*>/gu, ' ')
    // A decoded `&` between two letters is punctuation, so it separates words
    // rather than joining them (`a & b` is two words, not one `a&b`).
    .replace(/&/gu, ' ')

  const cjk = (text.match(CJK) ?? []).length
  const words = (
    text.replace(CJK, ' ').match(/[A-Za-z0-9][A-Za-z0-9'’-]*/gu) ?? []
  ).length

  const minutes = Math.ceil(words / 200 + cjk / 400)

  return { minutes: minutes > 0 ? minutes : 0, words: words + cjk }
}

/** CJK ranges, counted per character rather than per whitespace separated word. */
const CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu

/** Decode a numeric HTML entity, keeping zero width joiners out of the count. */
const decodeEntity = (value) => {
  if (!Number.isFinite(value) || value <= 0) return ' '
  try {
    const character = String.fromCodePoint(value)
    // Zero width space, ZWJ, BOM: invisible, so they are not a "word".
    return /[\u200b-\u200f\ufeff]/u.test(character) ? ' ' : character
  } catch {
    return ' '
  }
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
  return decodeEntities(String(value))
    .replace(/<[^>]*>/gu, '')
    .replace(/\s+/gu, ' ')
    .trim()
}

/**
 * The handful of entities an author is likely to type by hand.
 *
 * A frontmatter excerpt is written by hand, so `&amp;` there is literal text
 * rather than markup, and a rendered card would otherwise show the source of the
 * entity to the reader. The same table is used by the word counter, where every
 * name in it counts as exactly one character and anything unknown as a space.
 */
const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  mdash: '—',
  ndash: '–',
}

const decodeEntities = (value) =>
  value
    .replace(/&#x([0-9a-f]+);/giu, (_match, hex) => decodeEntity(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/gu, (_match, dec) => decodeEntity(Number.parseInt(dec, 10)))
    .replace(/&([a-z][a-z0-9]*);/giu, (match, name) => NAMED_ENTITIES[name.toLowerCase()] ?? match)
