/**
 * Slug used for tag archive folders and for the tag anchors on a post page.
 *
 * The value has to survive VuePress' page path resolution untouched:
 * `encodeURI(path.split('/').map(sanitizeFileName).join('/'))`. Anything that
 * `sanitizeFileName` would rewrite (`+`, `%`, …) or `encodeURI` would escape
 * (non ASCII) makes the generated folder and the link pointing at it disagree,
 * which is exactly the 404 this function exists to prevent.
 *
 * So the slug is restricted to `[a-z0-9-]`. When that drops characters the tag
 * did carry (`C++`, `Ünïcode`), a short hash is appended so two different tags
 * cannot collapse onto the same archive.
 *
 * The client uses the exact same rule through `slugifyTag` in `useBlog.js`;
 * both are kept in sync by `slugifyCore` below.
 *
 * @param {string} value
 * @returns {string}
 */
export const slugify = slugifyCore

/**
 * Deterministic, dependency-free slug rule shared by the Node and client sides.
 *
 * `hash` is a small FNV-1a variant rather than `node:crypto` so the browser
 * bundle can import this file directly and get byte-identical results — the
 * generated folder and the link that points at it are produced on two different
 * runtimes, so "close enough" would 404.
 *
 * @param {string} value
 * @returns {string}
 */
export function slugifyCore(value) {
  const text = String(value ?? '')

  const base = text
    .trim()
    .toLowerCase()
    .replace(/\s+/gu, '-')
    .replace(/[^a-z0-9-]/gu, '-')
    .replace(/-+/gu, '-')
    .replace(/^-|-$/gu, '')

  // Nothing usable left (`中文标签`, `!!!`): fall back to a content hash so the
  // archive still gets a stable, unique, ASCII folder.
  if (!base) return `tag-${hash(text)}`

  // Characters were dropped, so two tags may now share a slug. Disambiguate.
  const roundTrip = text.trim().toLowerCase().replace(/\s+/gu, '-')
  if (roundTrip !== base) return `${base}-${hash(text)}`

  return base
}

/**
 * Give every tag of one locale a slug no other tag of that locale shares.
 *
 * `slugify` already disambiguates two *different* spellings of one tag. This
 * catches the remaining collapse: two tags that differ only in characters the
 * slug rule drops and that then meet again on the same slug, plus the case of
 * two tags whose *hash* collides (32 bit, so not impossible on a huge site).
 * Without it two tags map onto one archive route, and whichever the build
 * creates last silently wins — a tag page that lists the wrong posts.
 *
 * Slugs are assigned in the order the tags are given, so the result is stable
 * for a fixed post set, and an existing folder never moves because an unrelated
 * tag was added later.
 *
 * @param {string[]} tags tag names, deduplicated by the caller
 * @returns {Map<string, string>} tag name → unique slug
 */
export const assignTagSlugs = (tags = []) => {
  const used = new Set()
  const slugs = new Map()

  for (const tag of tags) {
    const candidate = slugify(tag)
    let slug = candidate
    let suffix = 1

    while (used.has(slug)) {
      suffix += 1
      slug = `${candidate}-${suffix}`
    }

    used.add(slug)
    slugs.set(tag, slug)
  }

  return slugs
}

const hash = (value) => {
  let h = 0x811c9dc5

  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }

  return (h >>> 0).toString(16).padStart(8, '0')
}
