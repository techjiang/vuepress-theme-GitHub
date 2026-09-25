<script setup>
import GithubFooter from '../components/GithubFooter.vue'
import GithubNavbar from '../components/GithubNavbar.vue'
import GithubNotFound from '../components/GithubNotFound.vue'
</script>

<template>
  <div class="github-theme github-theme-not-found">
    <GithubNavbar />
    <main class="github-theme-main">
      <GithubNotFound />
    </main>
    <GithubFooter />
  </div>
</template>
