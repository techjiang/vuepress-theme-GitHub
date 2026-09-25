<script setup>
import { computed } from 'vue'
import { useSiteData } from 'vuepress/client'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'
import { resolveAuthorLinks } from '../utils/resolveAuthorLinks.js'

const site = useSiteData()
const themeLocale = useThemeLocaleData()

/**
 * Author links, declared once as `author.links` in the theme options. The same
 * resolver `WAuthor` uses, so the two render an identical list; entries whose
 * `link` is not an absolute URL (a QQ group number) stay plain text rather than
 * becoming a dead anchor.
 */
const authorLinks = computed(() => resolveAuthorLinks(themeLocale.value.author?.links))
</script>

<template>
  <footer
    v-if="themeLocale.footer !== false"
    class="github-site-footer"
  >
    <div class="github-site-footer-inner">
      <p
        v-if="themeLocale.author?.name"
        class="github-site-footer-author"
      >
        <span class="github-site-footer-author-label">{{ themeLocale.authorLabel }}</span>
        <span class="github-site-footer-author-name">{{ themeLocale.author.name }}</span>
      </p>

      <ul
        v-if="authorLinks.length"
        class="github-site-footer-links"
      >
        <li
          v-for="item in authorLinks"
          :key="`${item.name}-${item.link}`"
        >
          <a
            v-if="item.isExternal"
            :href="item.link"
            target="_blank"
            rel="noopener noreferrer"
          >{{ item.name }}</a>
          <span
            v-else
            class="github-site-footer-link-static"
          >{{ item.name }}<template v-if="item.link"> {{ item.link }}</template></span>
        </li>
      </ul>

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
