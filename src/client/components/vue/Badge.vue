<script setup>
defineProps({
  text: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    default: 'tip',
  },
  vertical: {
    type: String,
    default: 'top',
  },
  color: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <span
    class="badge"
    :class="[`badge-${type}`, `badge-${vertical}`]"
    :style="color ? { backgroundColor: color, borderColor: color } : undefined"
  >
    <slot>{{ text }}</slot>
  </span>
</template>
