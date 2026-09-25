<script setup>
defineProps({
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

const root = (props) => (props.link ? 'RouterLink' : 'div')
</script>

<template>
  <component
    :is="root({ link })"
    class="w-card"
    :class="{ 'w-card-horizontal': horizontal, 'w-card-transparent': transparent }"
    :to="link || undefined"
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
