<script setup>
import { computed } from 'vue'
import { useRouteLocale } from 'vuepress/client'
import { resolveHref } from '../../utils/resolveHref.js'

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  icon: {
    type: String,
    default: '',
  },
  image: {
    type: String,
    default: '',
  },
  link: {
    type: String,
    default: '',
  },
  subtitle: {
    type: String,
    default: '',
  },
  footer: {
    type: String,
    default: '',
  },
  horizontal: Boolean,
  transparent: Boolean,
  color: {
    type: String,
    default: '',
  },
})

const routeLocale = useRouteLocale()

/**
 * A card with a link is a `RouterLink`, without one it is a plain container.
 *
 * The link goes through the same resolver the navbar and the sidebar use, so a
 * card written as `/guide/install.md` — or as `/guide/` on a nested locale —
 * lands on the route the build actually created instead of a 404.
 */
const root = computed(() => (props.link ? 'RouterLink' : 'div'))
const to = computed(() => resolveHref(props.link, routeLocale.value))
</script>

<template>
  <component
    :is="root"
    class="w-card"
    :class="{ 'w-card-horizontal': horizontal, 'w-card-transparent': transparent }"
    :to="link ? to : undefined"
    :style="color ? { '--w-card-color': color } : undefined"
  >
    <img
      v-if="image"
      class="w-card-image"
      :src="image"
      :alt="title"
      loading="lazy"
    />

    <div class="w-card-body">
      <p
        v-if="icon || subtitle"
        class="w-card-header"
      >
        <span
          v-if="icon"
          class="w-card-icon"
          v-html="icon"
        />
        <span
          v-if="subtitle"
          class="w-card-subtitle"
        >{{ subtitle }}</span>
      </p>

      <p
        v-if="title"
        class="w-card-title"
      >
        <slot name="title">{{ title }}</slot>
      </p>

      <div class="w-card-content">
        <slot />
      </div>

      <p
        v-if="footer || $slots.footer"
        class="w-card-footer"
      >
        <slot name="footer">{{ footer }}</slot>
      </p>
    </div>
  </component>
</template>
