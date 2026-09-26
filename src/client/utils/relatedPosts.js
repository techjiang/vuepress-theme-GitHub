/**
 * How related two posts are, by the tags they share.
 *
 * Pure and dependency free so the ranking can be asserted without booting a
 * VuePress app — the composable around it only supplies the inputs.
 *
 * Tags are compared by name: `Shared` and `shared` are two different tags, which
 * is how the archives treat them too.
 *
 * @param {string[]} tags tags of the post being read
 * @param {string[]} candidateTags tags of the candidate
 * @param {number} [tagWeight] how much one shared tag is worth
 * @returns {number} `0` means "not related", so the caller can filter on it
 */
export const relatedScore = (tags = [], candidateTags = [], tagWeight = 2) => {
  const own = new Set(tags)

  // A non numeric weight would poison the whole comparison with `NaN`, and a
  // `NaN` comparator leaves the list in whatever order it arrived in.
  const weight = Number(tagWeight)
  const share = Number.isFinite(weight) && weight > 0 ? weight : 2

  return candidateTags.filter((tag) => own.has(tag)).length * share
}
