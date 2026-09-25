<script setup>
import { computed, provide, ref } from 'vue'

const props = defineProps({
  start: {
    type: Number,
    default: 1,
  },
  type: {
    type: String,
    default: 'default',
  },
})

const count = ref(0)

// Numbering lives on the container so nested content stays declarative: a
// `<WStep>` only asks for the next number when it mounts.
provide('wStepsRegister', () => props.start + count.value++)

const startValue = computed(() => props.start)
</script>

<template>
  <div
    class="w-steps"
    :class="`w-steps-${type}`"
    :style="{ '--w-steps-start': startValue }"
  >
    <slot />
  </div>
</template>
