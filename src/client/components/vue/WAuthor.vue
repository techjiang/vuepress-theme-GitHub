<script setup>
import { computed } from 'vue'
import { resolveAuthorLinks } from '../../utils/resolveAuthorLinks.js'

const props = defineProps({
  /**
   * Author display name. Required — an author block without a name is a bug,
   * not a layout to guess at.
   */
  name: {
    type: String,
    required: true,
  },
  avatar: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  /**
   * `links` is an array of `{ name, link, icon? }`. `icon` is a short label
   * rendered in place of a logo (`哔哩哔哩`, `QQ`, `QQ2`, …), because most of
   * these services ship no icon we can legally inline and a guessed URL would
   * render as a broken image.
   */
  links: {
    type: Array,
    default: () => [],
  },
})

const initials = computed(() => String(props.name ?? '?').slice(0, 1))

// Shared with the site footer, so the same `author.links` renders identically
// wherever it appears. A bare `QQ群` value carries the group number as its
// `link`; the resolver keeps it as display-only text rather than a dead anchor.
const visibleLinks = computed(() => resolveAuthorLinks(props.links))
</script>

<template>
  <section class="w-author">
    <div class="w-author-header">
      <img
        v-if="avatar"
        class="w-author-avatar"
        :src="avatar"
        :alt="name"
        loading="lazy"
      />
      <span
        v-else
        class="w-author-avatar w-author-avatar-fallback"
      >{{ initials }}</span>

      <div class="w-author-body">
        <p class="w-author-name">
          {{ name }}
        </p>
        <p
          v-if="description"
          class="w-author-description"
        >
          {{ description }}
        </p>
      </div>
    </div>

    <ul
      v-if="visibleLinks.length"
      class="w-author-links"
    >
      <li
        v-for="item in visibleLinks"
        :key="`${item.name}-${item.link}`"
        class="w-author-link"
      >
        <component
          :is="item.isExternal ? 'a' : 'span'"
          class="w-author-link-anchor"
          :href="item.isExternal ? item.link : undefined"
          :target="item.isExternal ? '_blank' : undefined"
          :rel="item.isExternal ? 'noopener noreferrer' : undefined"
        >
          <span
            v-if="item.icon"
            class="w-author-link-icon"
            aria-hidden="true"
          >{{ item.icon }}</span>
          <span class="w-author-link-name">{{ item.name }}</span>
          <span
            v-if="item.link"
            class="w-author-link-value"
          >{{ item.link }}</span>
        </component>
      </li>
    </ul>
  </section>
</template>
