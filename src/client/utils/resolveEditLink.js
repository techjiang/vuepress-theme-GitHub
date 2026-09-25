const EDIT_LINK_PATTERNS = {
  github: ':repo/edit/:branch/:path',
  gitlab: ':repo/-/edit/:branch/:path',
  gitee: ':repo/edit/:branch/:path',
  bitbucket: ':repo/src/:branch/:path?mode=edit&spa=0&at=:branch&fileviewer=file-view-default',
  cnb: ':repo/-/blob/:branch/:path',
}

const resolveRepoType = (repo) => {
  if (typeof repo !== 'string') return null

  if (/^https?:\/\/cnb\.(cool|dev)\//u.test(repo)) return 'cnb'
  if (/^https?:\/\/github\.com\//u.test(repo)) return 'github'
  if (/^https?:\/\/gitlab\.(com|[\w-]+)\//u.test(repo)) return 'gitlab'
  if (/^https?:\/\/gitee\.com\//u.test(repo)) return 'gitee'
  if (/^https?:\/\/bitbucket\.org\//u.test(repo)) return 'bitbucket'

  return null
}

/**
 * Build the href of the "edit this page" link.
 */
export const resolveEditLink = ({ repo, docsBranch, docsDir, editLinkPattern }, page) => {
  if (!repo) return null

  const pattern = editLinkPattern ?? EDIT_LINK_PATTERNS[resolveRepoType(repo)]
  if (!pattern) return null

  const filePathRelative = page.filePathRelative

  return pattern
    .replace(/:repo/u, repo)
    .replace(/:branch/u, docsBranch)
    .replace(/:path/u, filePathRelative ? `${docsDir}/${filePathRelative}` : '')
}
