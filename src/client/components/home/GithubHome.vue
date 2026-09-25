<script setup>
import { usePageData, usePageFrontmatter } from 'vuepress/client'
import { computed } from 'vue'
import GithubHomeFeatures from './GithubHomeFeatures.vue'
import GithubHomeHero from './GithubHomeHero.vue'

const frontmatter = usePageFrontmatter()
const page = usePageData()

const hero = computed(() => frontmatter.value.hero ?? null)
const features = computed(() => frontmatter.value.features ?? [])
const actions = computed(() => frontmatter.value.actions ?? hero.value?.actions ?? [])
</script>

<template>
  <div class="github-home">
    <GithubHomeHero
      v-if="hero"
      :hero="{ ...hero, actions }"
    />

    <div class="github-home-body">
      <div
        class="github-markdown-body github-home-content"
        vp-content
      >
        <h1
          v-if="!hero && page.title"
          class="github-home-title"
        >
          {{ page.title }}
        </h1>
        <Content />
      </div>

      <GithubHomeFeatures
        v-if="features.length"
        :features="features"
      />
    </div>
  </div>
</template>
