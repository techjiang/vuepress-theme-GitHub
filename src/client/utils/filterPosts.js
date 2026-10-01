/**
 * Filtering and matching rules for the blog listing.
 *
 * Kept as pure functions, away from the component, for two reasons. The rules
 * are the part worth testing without a browser, and the listing has to agree
 * with itself: the query grammar a reader types is the same one the result
 * count uses, which is only guaranteed if there is a single implementation.
 *
 * Everything here is *filtering* — the order of the list never changes. A
 * filtered listing that reorders itself makes the reading position jump, and
 * the sort is the blog's (pinned first, then newest), not the query's.
 */

/**
 * Normalise text for searching.
 *
 * Three transformations, all of them things a reader does not expect to matter:
 *
 * - case (`VuePress` finds `vuepress`);
 * - diacritics (`uber` finds `über`) — done by stripping combining marks after
 *   an NFD decomposition, which covers what `Intl` would, without a locale
 *   table;
 * - width (`Ｖｕｅ` finds `vue`) — full width forms are common in CJK input, and
 *   they otherwise compare as entirely different characters.
 *
 * The order matters: width folding first, because it produces base characters
 * that then need case folding and decomposing like any other.
 *
 * @param {string} value
 * @returns {string}
 */
export const normalizeForSearch = (value) =>
  String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .normalize('NFD')
    // Combining marks, which `NFD` split off, so `ü` matches `u`.
    .replace(/[\u0300-\u036f]/gu, '')
    .trim()

/**
 * Split a query into terms.
 *
 * Whitespace separates terms and every term must match (AND). A reader who
 * types two words means "both", not "either" — "either" is what a single
 * search box in an OS file picker does, and it is why those are useless.
 *
 * @param {string} query
 * @returns {string[]} normalised, non empty terms
 */
export const splitQuery = (query) =>
  normalizeForSearch(query)
    .split(/\s+/u)
    .filter(Boolean)

/** The text a term is matched against: title, excerpt and tags of a post. */
export const searchableText = (post) =>
  normalizeForSearch(
    [post.title, post.excerpt, ...(post.tags ?? [])].filter(Boolean).join(' \n '),
  )

/**
 * Whether a post matches the query.
 *
 * Every term has to appear somewhere in the post's own text (title, excerpt or
 * tags). Substring matching rather than word matching, so `vue` finds
 * `vuepress`, which is what a reader typing into a filter expects — and the
 * list is short enough that the loose match is a feature.
 *
 * @param {object} post
 * @param {string} query
 */
export const matchesQuery = (post, query) => {
  const terms = splitQuery(query)
  if (!terms.length) return true

  const text = searchableText(post)
  return terms.every((term) => text.includes(term))
}

/**
 * Filter a list of posts.
 *
 * `tag` is a set of tag names, and a post matches when it carries **any** of
 * them (OR). Selecting two tags is a reader widening the list, not narrowing
 * it to the intersection — tags are the site's own vocabularies, and a post
 * rarely has two unrelated ones. `sticky` narrows to pinned posts on top of
 * that.
 *
 * The result keeps the input order.
 *
 * @param {object[]} posts
 * @param {{ query?: string, tags?: string[], stickyOnly?: boolean }} criteria
 */
export const filterPosts = (posts, { query = '', tags = [], stickyOnly = false } = {}) => {
  const selected = new Set(tags)

  return posts.filter((post) => {
    if (stickyOnly && !(Number(post.sticky) > 0)) return false
    if (selected.size && !post.tags?.some((tag) => selected.has(tag))) return false
    return matchesQuery(post, query)
  })
}

/**
 * Tag names to offer in the filter bar, with their counts in the current list.
 *
 * Derived from the posts being filtered rather than from the whole site: the
 * numbers then describe the list the reader is looking at, and a tag that no
 * longer has a match disappears instead of offering an empty result.
 *
 * @param {object[]} posts
 * @returns {{ name: string, count: number }[]} sorted by name
 */
export const countTags = (posts) => {
  const counts = new Map()

  for (const post of posts) {
    for (const tag of post.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name))
}
