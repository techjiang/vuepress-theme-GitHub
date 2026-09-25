<script setup>
import { RouteLink, useRoutePath } from 'vuepress/client'
import { computed, ref, watch } from 'vue'
import GithubSidebarItems from './GithubSidebarItems.vue'
import { isActiveSidebarItem } from '../utils/index.js'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const routePath = useRoutePath()

const isGroup = computed(() => Array.isArray(props.item.children))
const isActive = computed(() => isActiveSidebarItem(props.item, routePath.value))

// Groups containing the active page start expanded, so the reader lands on the
// current page in context. Subsequent toggles are left to the user.
const expanded = ref(isActive.value)
watch(isActive, (value) => {
  if (value) expanded.value = true
})

const toggle = () => {
  expanded.value = !expanded.value
}
</script>

<template>
  <li class="github-sidebar-item" :class="{ 'is-active': isActive, 'is-group': isGroup }">
    <button
      v-if="isGroup"
      class="github-sidebar-group-toggle"
      type="button"
      :aria-expanded="expanded"
      @click="toggle"
    >
      <svg
        class="github-sidebar-arrow"
        :class="{ 'is-expanded': expanded }"
        viewBox="0 0 16 16"
        width="12"
        height="12"
        aria-hidden="true"
      >
        <path fill="currentColor" d="M6.22 3.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 0 1 0-1.06Z" />
      </svg>
      <span class="github-sidebar-text">{{ item.text }}</span>
    </button>

    <RouteLink v-else class="github-sidebar-link" :to="item.link">
      {{ item.text }}
    </RouteLink>

    <GithubSidebarItems v-if="isGroup && expanded" :items="item.children" />
  </li>
</template>
