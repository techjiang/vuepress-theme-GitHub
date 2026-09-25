<script setup>
defineProps({
  color: {
    type: String,
    default: 'var(--github-attention-subtle)',
  },
  type: {
    type: String,
    default: 'background',
  },
})
</script>

<template>
  <span
    class="w-mark"
    :class="`w-mark-${type}`"
    :style="{ '--w-mark-color': color }"
  >
    <slot />
  </span>
</template>
