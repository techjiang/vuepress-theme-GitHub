<script setup>
defineProps({
  cols: {
    type: [Number, String],
    default: 2,
  },
})
</script>

<template>
  <div
    class="w-cards"
    :style="{ '--w-cards-cols': String(cols) }"
  >
    <slot />
  </div>
</template>
