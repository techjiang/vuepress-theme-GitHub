import { defineClientConfig } from 'vuepress/client'
import * as components from './components/index.js'
import { scrollPromise, setupDarkMode } from './composables/index.js'
import Layout from './layouts/Layout.vue'
import NotFound from './layouts/NotFound.vue'
import { resolveHref } from './utils/resolveHref.js'
import './styles/index.scss'

export default defineClientConfig({
  enhance({ app, router }) {
    /**
     * `resolveHref` is also needed by user components (a card with a link, a
     * hand written list). Exposing it here keeps the rule in one place instead
     * of every site re-implementing "markdown link → route".
     */
    app.config.globalProperties.$resolveHref = resolveHref

    // Wait for the page transition to finish before the router scrolls to an
    // anchor, otherwise the target element is still moving.
    const scrollBehavior = router.options.scrollBehavior
    router.options.scrollBehavior = async (...args) => {
      await scrollPromise.wait()
      return scrollBehavior(...args)
    }

    for (const [name, component] of Object.entries(components)) {
      app.component(name, component)
    }
  },

  setup() {
    setupDarkMode()
  },

  layouts: {
    // The theme owns two layouts only. Blog/tag/archive views are selected
    // through frontmatter inside `Layout`, so they keep the same shell.
    Layout,
    NotFound,
  },
})
