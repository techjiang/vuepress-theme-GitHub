<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'info',
  },
  title: {
    type: String,
    default: '',
  },
})

const ICONS = {
  info: 'ⓘ',
  tip: '✦',
  warning: '⚠',
  danger: '⛔',
  important: '❗',
  note: '✎',
}

const icon = computed(() => ICONS[props.type] ?? ICONS.info)
</script>

<template>
  <div
    class="w-note"
    :class="`w-note-${type}`"
    role="note"
  >
    <div
      v-if="title"
      class="w-note-title"
    >
      <span
        class="w-note-icon"
        aria-hidden="true"
      >{{ icon }}</span>
      {{ title }}
    </div>
    <div class="w-note-content">
      <slot />
    </div>
  </div>
</template>
