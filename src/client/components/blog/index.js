/**
 * Blog building blocks.
 *
 * Kept out of `components/index.js` on purpose: everything in that module is
 * registered as a *global* component (see `client/config.js`), and these are
 * meant to be imported by a page that wants to render a listing of its own.
 * Making them global would also put the blog layouts — `GithubPostListLayout`
 * and friends — into every page's scope, shadowing a user component that
 * happens to share a name.
 *
 * The blog *views* are still selected through `blogView` frontmatter; this
 * module is for composing a page by hand.
 */
export { default as GithubArchivesLayout } from './GithubArchivesLayout.vue'
export { default as GithubListItemLayout } from './GithubListItemLayout.vue'
export { default as GithubPagination } from './GithubPagination.vue'
export { default as GithubRelatedPosts } from './GithubRelatedPosts.vue'
export { default as GithubPostFilter } from './GithubPostFilter.vue'
export { default as GithubPostItem } from './GithubPostItem.vue'
export { default as GithubPostLead } from './GithubPostLead.vue'
export { default as GithubPostList } from './GithubPostList.vue'
export { default as GithubPostListLayout } from './GithubPostListLayout.vue'
export { default as GithubTag } from './GithubTag.vue'
export { default as GithubTagIndexLayout } from './GithubTagIndexLayout.vue'
export { default as GithubTagLayout } from './GithubTagLayout.vue'
