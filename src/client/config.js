import { defineClientConfig } from 'vuepress/client'
import {
  scrollPromise,
  setupDarkMode,
  setupSidebarItems,
} from './composables/index.js'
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
  },

  setup() {
    setupDarkMode()
    setupSidebarItems()
  },

  layouts: {
    Layout,
    NotFound,
  },
})
