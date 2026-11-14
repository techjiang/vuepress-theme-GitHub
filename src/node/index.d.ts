/**
 * Type declarations for the theme entry.
 *
 * The options surface is defined as JSDoc typedefs in `types.js`; TypeScript
 * consumers cannot see those across a package boundary, so the public shape is
 * restated here. The two must stay in sync — `docs/guide/development.md`
 * documents that contract.
 */
import type { Theme } from 'vuepress'

export interface GithubBlogOptions {
  /** Folder holding the posts, relative to the locale folder. **Default:** `posts` */
  postsDir?: string
  /** Route of the generated post listing. **Default:** `/blog/` */
  postsPath?: string
  /** Route of the per-tag listings. **Default:** `/blog/tags/` */
  tagsPath?: string
  /** Route of the archive view. **Default:** `/blog/archives/` */
  archivesPath?: string
  /** Posts per page. **Default:** `12` */
  perPage?: number
  /** Split the listing into pages. **Default:** `true` */
  pagination?: boolean
  /** Heading of the generated listing; `false` renders no heading. */
  title?: string | false
  /** Intro paragraph above the listing. */
  intro?: string
  /** Reading time template, `:minutes` is replaced. **Default:** `:minutes min read` */
  readingTime?: string
  /** Word count template, `:words` is replaced. Unset hides it. */
  words?: string
  /** Label of the pinned post marker. **Default:** `Pinned` */
  sticky?: string
}

export interface GithubAuthor {
  name: string
  avatar?: string
  description?: string
  links?: { name: string; link: string; icon?: string }[]
}

export interface GithubRelatedPostsOptions {
  title?: string
  limit?: number
  tagWeight?: number
}

export interface GithubThemeOptions {
  /** Site domain. Enables SEO tags, sitemap and feeds. */
  hostname?: string
  logo?: string
  logoDark?: string
  /** Repository URL, used by the repo button and the edit link. */
  repo?: string
  docsDir?: string
  docsBranch?: string
  navbar?: unknown[]
  sidebar?: unknown
  sidebarExtra?: unknown[]
  /** Depth of the in-page table of contents, `2`–`6`. **Default:** `2` */
  sidebarDepth?: number
  notFound?: string[]
  backToTop?: boolean
  toggleColorMode?: boolean
  /** Reading progress bar. **Default:** `true` */
  progressBar?: boolean
  /** Number nested headings in the table of contents. **Default:** `true` */
  numbered?: boolean
  /** Show a language label on code blocks. **Default:** `true` */
  codeBlockLanguage?: boolean
  /** Copy a section permalink when a heading anchor is clicked. **Default:** `true` */
  headingAnchor?: boolean
  /** Trap focus inside the mobile drawer. **Default:** `true` */
  drawerTrapFocus?: boolean
  /** Related posts block; `false` hides it. */
  relatedPosts?: boolean | GithubRelatedPostsOptions
  editLink?: boolean
  editLinkText?: string
  editLinkPattern?: string
  lastUpdated?: boolean
  contributors?: boolean
  footer?: { message?: string; copyright?: string }
  author?: GithubAuthor
  search?: boolean | Record<string, unknown>
  blog?: GithubBlogOptions | false
  /** Switches and options for the bundled behavior plugins. */
  themePlugins?: Record<string, boolean | Record<string, unknown>>
  locales?: Record<string, Omit<GithubThemeOptions, 'locales'>>
  [key: string]: unknown
}

/** Create the GitHub-style VuePress theme. */
export declare const githubTheme: (options?: GithubThemeOptions) => Theme

export default githubTheme
