<script setup>
defineProps({
  hero: {
    type: Object,
    required: true,
  },
})
</script>

<template>
  <header
    class="github-home-hero"
    :class="{ 'has-image': hero.image }"
  >
    <div class="github-home-hero-inner">
      <div class="github-home-hero-content">
        <p
          v-if="hero.name"
          class="github-home-hero-name"
        >
          {{ hero.name }}
        </p>
        <h1
          v-if="hero.text"
          class="github-home-hero-text"
        >
          {{ hero.text }}
        </h1>
        <p
          v-if="hero.tagline"
          class="github-home-hero-tagline"
        >
          {{ hero.tagline }}
        </p>

        <div
          v-if="hero.actions?.length"
          class="github-home-hero-actions"
        >
          <RouterLink
            v-for="action in hero.actions"
            :key="action.text"
            class="github-button"
            :class="action.theme ?? 'brand'"
            :to="action.link"
          >
            {{ action.text }}
          </RouterLink>
        </div>
      </div>

      <img
        v-if="hero.image"
        class="github-home-hero-image"
        :src="hero.image"
        :alt="hero.imageAlt ?? hero.text ?? ''"
      />
    </div>
  </header>
</template>
