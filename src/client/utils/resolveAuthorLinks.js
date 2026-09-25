/**
 * The link entries of `author.links`, normalised for rendering.
 *
 * The footer and `WAuthor` both render this list, and they used to filter it
 * with two different rules — the footer dropped an entry that only had a `link`,
 * the component kept it — so the same option rendered differently depending on
 * where it appeared. One rule, used by both, is the only way to keep them equal.
 *
 * A bare value that is not an absolute URL (`291974598`, a QQ group number) is
 * *not* a link: putting it in an `href` produces an anchor that goes nowhere and
 * copies out wrong, so those entries are flagged as display-only and rendered as
 * text.
 *
 * @param {Array<{ name?: string, link?: string, icon?: string }>} links
 * @returns {Array<{ name: string, link: string, icon: string, isExternal: boolean }>}
 */
export const resolveAuthorLinks = (links = []) => {
  if (!Array.isArray(links)) return []

  const resolved = []

  for (const item of links) {
    if (!item || (!item.name && !item.link)) continue

    const link = String(item.link ?? '').trim()
    const name = String(item.name ?? link).trim()

    if (!name) continue

    resolved.push({
      name,
      // The value is kept even when it is not a URL, so the footer can show a
      // QQ group number next to its label instead of dropping it.
      link,
      icon: String(item.icon ?? ''),
      isExternal: /^https?:\/\//u.test(link),
    })
  }

  return resolved
}
