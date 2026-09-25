<script setup>
defineProps({
  features: {
    type: Array,
    required: true,
  },
})
</script>

<template>
  <section class="github-home-features">
    <div
      v-for="feature in features"
      :key="feature.title"
      class="github-home-feature"
      :class="{ 'has-icon': feature.icon }"
    >
      <span
        v-if="feature.icon"
        class="github-home-feature-icon"
        v-html="feature.icon"
      />
      <h3 class="github-home-feature-title">
        {{ feature.title }}
      </h3>
      <p
        v-if="feature.details"
        class="github-home-feature-details"
      >
        {{ feature.details }}
      </p>
    </div>
  </section>
</template>
