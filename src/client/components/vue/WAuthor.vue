<script setup>
import { computed } from 'vue'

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

/**
 * A bare `QQ群` link has nothing to point at, so those entries carry the number
 * as their `link`. Only turn it into a URL when it actually looks like one,
 * otherwise the value is display-only.
 */
const isExternal = (link) => /^https?:\/\//u.test(link ?? '')

const initials = computed(() => String(props.name ?? '?').slice(0, 1))

const visibleLinks = computed(() =>
  props.links.filter((item) => item && (item.name || item.link)),
)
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
          :is="isExternal(item.link) ? 'a' : 'span'"
          class="w-author-link-anchor"
          :href="isExternal(item.link) ? item.link : undefined"
          :target="isExternal(item.link) ? '_blank' : undefined"
          :rel="isExternal(item.link) ? 'noopener noreferrer' : undefined"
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
