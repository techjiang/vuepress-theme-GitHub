<script setup>
import { computed } from 'vue'

const props = defineProps({
  /**
   * `items` is normally not written by hand: the theme collects `friends` from
   * `data/friends.yml` and from the page frontmatter, and the component merges
   * them so markdown can stay declarative.
   */
  items: {
    type: Array,
    default: () => [],
  },
  cols: {
    type: Number,
    default: 3,
  },
  title: {
    type: String,
    default: '',
  },
})

const resolved = computed(() => props.items)
</script>

<template>
  <div class="friend-links-wrapper">
    <p
      v-if="title"
      class="friend-links-title"
    >
      {{ title }}
    </p>
    <ul
      class="friend-links"
      :style="{ '--friend-links-cols': cols }"
    >
      <li
        v-for="item in resolved"
        :key="item.link"
        class="friend-link"
      >
        <a
          class="friend-link-anchor"
          :href="item.link"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            v-if="item.avatar || item.logo"
            class="friend-link-avatar"
            :src="item.avatar ?? item.logo"
            :alt="item.name"
            loading="lazy"
          />
          <span
            v-else
            class="friend-link-avatar friend-link-avatar-fallback"
          >{{ String(item.name ?? '?').slice(0, 1) }}</span>

          <span class="friend-link-body">
            <span class="friend-link-name">{{ item.name }}</span>
            <span
              v-if="item.desc || item.description"
              class="friend-link-desc"
            >{{ item.desc ?? item.description }}</span>
          </span>
        </a>
      </li>
    </ul>
  </div>
</template>
