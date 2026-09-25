<script setup>
import { computed, getCurrentInstance, inject, onMounted, ref } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  icon: {
    type: String,
    default: '',
  },
})

const index = ref(null)
const register = inject('wStepsRegister', null)

onMounted(() => {
  if (register) index.value = register()
})

const instance = getCurrentInstance()
const fallbackIndex = computed(() => (instance?.vnode?.key ?? 0) + 1)
</script>

<template>
  <div class="w-step">
    <div class="w-step-marker">
      <span v-if="icon" v-html="icon" />
      <template v-else>{{ index ?? fallbackIndex }}</template>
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
