<script setup>
import { inject } from 'vue'

defineProps({
  title: {
    type: String,
    default: '',
  },
  icon: {
    type: String,
    default: '',
  },
})

/**
 * The step's number, taken from the container while rendering.
 *
 * Resolved during `setup` rather than in `onMounted`: the number has to be in
 * the server rendered markup, or the client's first paint disagrees with the
 * HTML it was hydrated from. See `WSteps` for the bug this fixes.
 */
const next = inject('wStepsNext', null)
const index = next ? next() : null
</script>

<template>
  <div class="w-step">
    <div class="w-step-marker">
      <span v-if="icon" v-html="icon" />
      <template v-else>{{ index ?? 1 }}</template>
    </div>
    <div class="w-step-body">
      <p
        v-if="title || $slots.title"
        class="w-step-title"
      >
        <slot name="title">{{ title }}</slot>
      </p>
      <div class="w-step-content">
        <slot />
      </div>
    </div>
  </div>
</template>
