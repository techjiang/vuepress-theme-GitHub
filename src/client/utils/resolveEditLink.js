import { resolveRepoType } from './resolveRepoType.js'

const EDIT_LINK_PATTERNS = {
  GitHub: ({ repo, docsBranch, docsDir, filePathRelative }) =>
    `${repo}/edit/${docsBranch}/${docsDir}/${filePathRelative}`,
  GitLab: ({ repo, docsBranch, docsDir, filePathRelative }) =>
    `${repo}/-/edit/${docsBranch}/${docsDir}/${filePathRelative}`,
  Gitee: ({ repo, docsBranch, docsDir, filePathRelative }) =>
    `${repo}/edit/${docsBranch}/${docsDir}/${filePathRelative}`,
  Bitbucket: ({ repo, docsBranch, docsDir, filePathRelative }) =>
    `${repo}/src/${docsBranch}/${docsDir}/${filePathRelative}?mode=edit`,
  CNB: ({ repo, docsBranch, docsDir, filePathRelative }) =>
    `${repo}/-/edit/${docsBranch}/${docsDir}/${filePathRelative}`,
}

/**
 * Resolve the "edit this page" link. Returns `null` when the link cannot be
 * built, so callers can simply skip rendering it.
 *
 * @param {object} options
 * @returns {{ text: string, link: string } | null}
 */
export const resolveEditLink = ({
  repo,
  editLinkPattern,
  docsBranch = 'main',
  docsDir = '',
  filePathRelative,
}) => {
  if (!filePathRelative) return null

  if (editLinkPattern) {
    return {
      text: 'Edit this page',
      link: editLinkPattern
        .replace(/:repo/g, repo ?? '')
        .replace(/:branch/g, docsBranch)
        .replace(/:docsDir/g, docsDir)
        .replace(/:path/g, filePathRelative),
    }
  }

  const repoType = resolveRepoType(repo)
  const pattern = repoType ? EDIT_LINK_PATTERNS[repoType] : null
  if (!repo || !pattern) return null

  return {
    text: 'Edit this page',
    link: pattern({ repo, docsBranch, docsDir, filePathRelative }),
  }
}
