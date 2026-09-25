import { resolveRepoType } from './resolveRepoType.js'

export const EDIT_LINK_PATTERNS = {
  github: ':repo/edit/:branch/:path',
  gitlab: ':repo/-/edit/:branch/:path',
  gitee: ':repo/edit/:branch/:path',
  bitbucket: ':repo/src/:branch/:path?mode=edit&spa=0&at=:branch&fileviewer=file-view-default',
  cnb: ':repo/-/blob/:branch/:path',
}

/**
 * Build the href of the "edit this page" link.
 *
 * @param {string} repo
 * @param {import('vuepress').Page} page
 * @param {import('../types.js').GithubThemeLocaleOptions} options
 * @returns {string | null}
 */
export const resolveEditLink = ({ repo, docsBranch, docsDir, editLinkPattern }, page) => {
  if (!repo) return null

  const type = resolveRepoType(repo)
  let pattern = editLinkPattern ?? EDIT_LINK_PATTERNS[type]
  if (!pattern) return null

  const filePathRelative = page.filePathRelative

  pattern = pattern
    .replace(/:repo/u, repo)
    .replace(/:branch/u, docsBranch)
    .replace(/:path/u, filePathRelative ? `${docsDir}/${filePathRelative}` : '')

  return pattern
}
