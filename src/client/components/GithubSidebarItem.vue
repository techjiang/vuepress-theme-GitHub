<script setup>
import { useRoutePath } from 'vuepress/client'
import { computed, inject, ref, watch } from 'vue'
import GithubSidebarItems from './GithubSidebarItems.vue'
import { isActiveItem } from '../utils/resolveSidebarItems.js'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const routePath = useRoutePath()

const isActive = computed(() => isActiveItem(props.item.link, routePath.value))

const containsActive = computed(() => {
  if (isActive.value) return true
  const walk = (items) =>
    (items ?? []).some((child) => isActiveItem(child.link, routePath.value) || walk(child.children))
  return walk(props.item.children)
})

// These items may be rendered twice at once — once in the desktop rail and once
// in the mobile drawer — and the two copies agree only by convention, not by
// state. `collapseSidebar` on the current page tells both of them, including
// when the click happened in the other one.
const collapse = inject('githubSidebarCollapse', null)
const isOpen = ref(containsActive.value)

watch(containsActive, (value) => {
  if (value && !collapse?.value) isOpen.value = true
})

/** Collapse every group, including the one that contains the current page. */
if (collapse) {
  watch(collapse, (value) => {
    if (value) isOpen.value = false
  })
}

const toggle = () => {
  isOpen.value = !isOpen.value
}

/**
 * A group heading can carry a link as well as its children.
 *
 * Activating it means both things at once: the group opens (so the reader sees
 * where they landed) and the route changes. Reopening on the route change is
 * what keeps the section visible after the navigation, even if a previous
 * "collapse all" had closed it.
 */
const onGroupNavigate = () => {
  isOpen.value = true
}
</script>

<template>
  <li
    class="github-sidebar-item"
    :class="{
      'github-sidebar-item-group': !!item.children?.length,
      'github-sidebar-item-link': !!item.link && !item.children?.length,
      active: isActive,
      'contains-active': containsActive,
    }"
  >
    <template v-if="item.children?.length">
      <button
        type="button"
        class="github-sidebar-group-title"
        :class="{ 'contains-active': containsActive }"
        :aria-expanded="isOpen"
        @click="toggle"
      >
        <svg
          class="github-sidebar-caret"
          :class="{ open: isOpen }"
          viewBox="0 0 16 16"
          width="12"
          height="12"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M6.22 3.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 0 1 0-1.06Z"
          />
        </svg>
        <RouterLink
          v-if="item.link"
          class="github-sidebar-group-link"
          :to="item.link"
          @click="onGroupNavigate"
        >
          {{ item.text }}
        </RouterLink>
        <span v-else>{{ item.text }}</span>
      </button>

      <Transition name="github-collapse">
        <GithubSidebarItems
          v-show="isOpen"
          class="github-sidebar-items-nested"
          :items="item.children"
        />
      </Transition>
    </template>

    <RouterLink
      v-else-if="item.link"
      class="github-sidebar-item-link-anchor"
      :to="item.link"
    >
      <span class="github-sidebar-item-text">{{ item.text }}</span>
    </RouterLink>
  </li>
</template>
