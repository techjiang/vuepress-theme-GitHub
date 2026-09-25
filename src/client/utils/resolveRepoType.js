/**
 * Resolve the type of a git repository from its URL.
 *
 * Shared by the Node and client sides: the "edit this page" link is built on
 * the Node side and rendered on the client, so both have to agree on which
 * host a `repo` option points at.
 *
 * @param {string | null} repo
 * @returns {'github' | 'gitlab' | 'gitee' | 'bitbucket' | 'cnb' | null}
 */
export const resolveRepoType = (repo) => {
  if (typeof repo !== 'string') return null

  if (/^https?:\/\/cnb\.(cool|dev)\//u.test(repo)) return 'cnb'
  if (/^https?:\/\/github\.com\//u.test(repo)) return 'github'
  if (/^https?:\/\/gitlab\.(com|[\w-]+)\//u.test(repo)) return 'gitlab'
  if (/^https?:\/\/gitee\.com\//u.test(repo)) return 'gitee'
  if (/^https?:\/\/bitbucket\.org\//u.test(repo)) return 'bitbucket'

  return null
}

export const REPO_HOSTS = {
  github: { label: 'GitHub', icon: 'github' },
  gitlab: { label: 'GitLab', icon: 'gitlab' },
  gitee: { label: 'Gitee', icon: 'gitee' },
  bitbucket: { label: 'Bitbucket', icon: 'bitbucket' },
  cnb: { label: 'CNB', icon: 'cnb' },
}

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
 * @param {{ repo?: string, docsBranch?: string, docsDir?: string, editLinkPattern?: string }} options
 * @param {{ filePathRelative?: string | null }} page
 * @returns {string | null} null when the link cannot be built
 */
export const resolveEditLink = ({ repo, docsBranch, docsDir, editLinkPattern }, page) => {
  if (!repo) return null

  const pattern = editLinkPattern ?? EDIT_LINK_PATTERNS[resolveRepoType(repo)]
  // An unknown host has no pattern, and a pattern without `:path` would render
  // a link that edits nothing.
  if (!pattern || !page?.filePathRelative) return null

  return pattern
    .replace(/:repo/gu, repo)
    .replace(/:branch/gu, docsBranch ?? 'main')
    .replace(/:path/gu, `${docsDir ?? 'docs'}/${page.filePathRelative}`)
}
