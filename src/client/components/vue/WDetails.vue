<script setup>
defineProps({
  title: {
    type: String,
    default: 'Details',
  },
  open: Boolean,
})
</script>

<template>
  <details
    class="w-details"
    :open="open"
  >
    <summary class="w-details-summary">
      <slot name="title">{{ title }}</slot>
    </summary>
    <div class="w-details-content">
      <slot />
    </div>
  </details>
</template>
