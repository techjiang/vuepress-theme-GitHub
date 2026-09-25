<script setup>
import { useRoutePath } from 'vuepress/client'
import { computed, ref, watch } from 'vue'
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

const isOpen = ref(containsActive.value)

watch(containsActive, (value) => {
  if (value) isOpen.value = true
})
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
        @click="isOpen = !isOpen"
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
