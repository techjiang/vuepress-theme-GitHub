<script setup>
import { useSiteData } from 'vuepress/client'
import { computed } from 'vue'
import GithubSidebarItems from './GithubSidebarItems.vue'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'
import { onDrawerNavigate } from '../events/index.js'

defineProps({
  items: {
    type: Array,
    required: true,
  },
  /**
   * Render the mobile drawer variant: the element stops being the desktop
   * `<aside>` so the rail and the drawer never share an id, and any link inside
   * it closes the drawer it lives in.
   */
  drawer: {
    type: Boolean,
    default: false,
  },
})

const site = useSiteData()
const themeLocale = useThemeLocaleData()

// `sidebarLabel` wins when set; otherwise it is "<site title> navigation", so
// a screen reader announcing two landmarks on the same page can tell them
// apart. The fallback is deliberately not the word "Sidebar": it carries no
// information about the site.
const label = computed(
  () => themeLocale.value.sidebarLabel || `${site.value?.title ?? 'Site'} navigation`,
)

const onLinkActivate = () => onDrawerNavigate()
</script>

<template>
  <component
    :is="drawer ? 'div' : 'aside'"
    :id="drawer ? undefined : 'github-sidebar'"
    class="github-sidebar"
    :class="{ 'github-sidebar-drawer': drawer }"
    @click="drawer ? onLinkActivate() : undefined"
  >
    <nav
      class="github-sidebar-nav"
      :aria-label="label"
    >
      <GithubSidebarItems :items="items" />
    </nav>
  </component>
</template>
