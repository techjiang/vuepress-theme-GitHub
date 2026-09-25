/** Strip the markup a heading may legitimately contain (`code`, `em`). */
const plainText = (html) => String(html ?? '').replace(/<[^>]*>/gu, '')

/**
 * Number the headings, GitHub style.
 *
 * GitHub shows "2.1. Install" in the table of contents without touching the
 * document, and that is the rule here too: the numbers are derived from the
 * heading list, never written into the markdown, so they cannot drift from it.
 * A heading whose text already starts with a number is left alone rather than
 * numbered twice.
 *
 * @param {Array<{ level: number, slug: string, title: string }>} headers
 * @returns {Array<object>} the same list with a `number` on the nested levels
 */
export const numberHeaders = (headers = []) => {
  const counters = []

  return headers.map((header) => {
    const level = Math.min(Math.max(header.level, 1), 6)

    counters.length = Math.min(counters.length, level)
    counters[level - 1] = (counters[level - 1] ?? 0) + 1
    for (let deeper = level; deeper < counters.length; deeper += 1) counters[deeper] = 0

    // The first heading has nothing to nest under, so a root `h2` is never
    // prefixed — the same reason GitHub leaves the first heading unnumbered.
    const hasParent = counters.slice(0, level - 1).some((count) => count > 0)
    const isNumberedLevel = level <= 3
    const alreadyNumbered = /^\s*\d/u.test(plainText(header.title))

    const number =
      hasParent && isNumberedLevel && !alreadyNumbered
        ? counters.slice(0, level).filter(Boolean).join('.')
        : ''

    return { ...header, number }
  })
}
