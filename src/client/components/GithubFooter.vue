<script setup>
import { useSiteData } from 'vuepress/client'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const site = useSiteData()
const themeLocale = useThemeLocaleData()
</script>

<template>
  <footer
    v-if="themeLocale.footer !== false"
    class="github-site-footer"
  >
    <div class="github-site-footer-inner">
      <p class="github-site-footer-message">
        {{ themeLocale.footer?.message ?? `© ${new Date().getFullYear()} ${site.title}` }}
      </p>
      <p
        v-if="themeLocale.footer?.copyright"
        class="github-site-footer-copyright"
      >
        {{ themeLocale.footer.copyright }}
      </p>
    </div>
  </footer>
</template>
