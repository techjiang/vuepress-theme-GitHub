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

/**
 * Number of the *next* step.
 *
 * A plain counter handed to the children. It used to be a function that each
 * child called from `onMounted`, which works on the client but not during a
 * server render: `onMounted` does not run while rendering to a string, so every
 * child fell back to its own placeholder and **all four steps rendered as
 * "1"** in the HTML — with the correct numbers appearing only after hydration.
 * That is a hydration mismatch on every page using `WSteps`.
 *
 * Handing out the number during render instead keeps the server and the client
 * in agreement, because the children render in document order on both.
 */
const next = ref(props.start)

provide('wStepsNext', () => {
  const value = next.value
  next.value += 1
  return value
})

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
