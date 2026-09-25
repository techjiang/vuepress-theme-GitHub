import { defineClientConfig } from 'vuepress/client'
import * as components from './components/index.js'
import { scrollPromise, setupDarkMode } from './composables/index.js'
import Layout from './layouts/Layout.vue'
import NotFound from './layouts/NotFound.vue'
import './styles/index.scss'

export default defineClientConfig({
  enhance({ app, router }) {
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
