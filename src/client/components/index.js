/**
 * Globally registered components.
 *
 * Everything exported here is registered by `client/config.js` under its own
 * name, so a markdown file can use it without importing.
 *
 * What is deliberately *not* here: the blog views (`GithubPostListLayout` and
 * friends), the page level blocks and the home blocks. They are reachable
 * through `vuepress-theme-github/client`, where a page that wants one imports
 * it explicitly — registering them globally would shadow a user component that
 * happens to share a name (`GithubPage` is a realistic collision).
 *
 * Every documentation component is registered — `WCard`, `WCardList`, `WSteps`
 * and `WStep` included. The guide tells authors to drop them straight into
 * markdown with no import, and a missing registration is not a compile error: it
 * is a runtime "failed to resolve component", which renders as nothing at all.
 * What stays out of global scope is the *shell* (the page level blocks and the
 * blog layouts), because a site composing its own shell should import those
 * explicitly rather than shadow the theme's.
 */
export { default as Badge } from './vue/Badge.vue'
export { default as FriendLinks } from './vue/FriendLinks.vue'
export { default as WCardList } from './vue/WCardList.vue'
export { default as WCards } from './vue/WCards.vue'
export { default as WStep } from './vue/WStep.vue'
export { default as WSteps } from './vue/WSteps.vue'
export { default as GithubSidebar } from './GithubSidebar.vue'
export { default as GithubSidebarItem } from './GithubSidebarItem.vue'
export { default as GithubSidebarItems } from './GithubSidebarItems.vue'
export { default as GithubHeadingAnchor } from './GithubHeadingAnchor.vue'
export { default as GithubToc } from './GithubToc.vue'
export { default as GithubTocItem } from './GithubTocItem.vue'
export { default as WAuthor } from './vue/WAuthor.vue'
export { default as WBadgeGroup } from './vue/WBadgeGroup.vue'
export { default as WCard } from './vue/WCard.vue'
export { default as WDetails } from './vue/WDetails.vue'
export { default as WMark } from './vue/WMark.vue'
export { default as WNote } from './vue/WNote.vue'
export { default as WRepoCard } from './vue/WRepoCard.vue'
