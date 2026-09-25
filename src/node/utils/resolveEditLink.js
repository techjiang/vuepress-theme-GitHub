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
 * Resolve the "edit this page" link for a page.
 *
 * @param {object} options
 * @param {string | null} options.repo
 * @param {string | null} [options.editLinkPattern]
 * @param {string} [options.docsBranch]
 * @param {string} [options.docsDir]
 * @param {string | null} options.filePathRelative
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
