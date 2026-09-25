/**
 * Resolve the repository host from a repo URL.
 *
 * @param {string | null | undefined} repo
 * @returns {'GitHub' | 'GitLab' | 'Gitee' | 'Bitbucket' | 'CNB' | null}
 */
export const resolveRepoType = (repo) => {
  if (!repo) return null
  if (/^(?:https?:\/\/)?(?:www\.)?github\.com\//.test(repo)) return 'GitHub'
  if (/^(?:https?:\/\/)?(?:www\.)?gitlab\.com\//.test(repo)) return 'GitLab'
  if (/^(?:https?:\/\/)?(?:www\.)?gitee\.com\//.test(repo)) return 'Gitee'
  if (/^(?:https?:\/\/)?(?:www\.)?bitbucket\.org\//.test(repo)) return 'Bitbucket'
  if (/^(?:https?:\/\/)?(?:[^/]*\.)?cnb\.cool\//.test(repo)) return 'CNB'
  return null
}
