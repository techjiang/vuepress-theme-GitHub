/**
 * Resolve the type of a git repository from its URL.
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
