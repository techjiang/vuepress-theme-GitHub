<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vuepress/client'
import GithubDropdownTransition from './GithubDropdownTransition.vue'
import { useLanguageLinks, useNavLink } from '../composables/useNavLink.js'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

const emit = defineEmits(['navigate'])

const route = useRoute()
const themeLocale = useThemeLocaleData()
const languageLinks = useLanguageLinks()

const navbar = computed(() => themeLocale.value.navbar ?? [])
const showLanguages = computed(() => languageLinks.value.length > 1)

const openIndex = ref(-1)

watch(
  () => route.path,
  () => {
    openIndex.value = -1
    emit('navigate')
  },
)

// Resolving once per item keeps the template readable; the composables are
// cheap and reactive, so a small helper is all that is needed.
const linkState = computed(() =>
  navbar.value.map((item) => ({
    item,
    self: useNavLink(item),
    children: (item.children ?? []).map((child) => ({ item: child, ...useNavLink(child) })),
  })),
)
</script>

<template>
  <nav
    v-if="navbar.length || showLanguages"
    class="github-navbar-links-nav"
    :aria-label="themeLocale.siteNavLabel"
  >
    <div
      v-for="({ item, self, children }, index) in linkState"
      :key="item.text ?? index"
      class="github-navbar-item"
    >
      <template v-if="children.length">
        <button
          type="button"
          class="github-navbar-link github-navbar-link-dropdown"
          :class="{ active: children.some((child) => child.isActive.value) }"
          :aria-expanded="openIndex === index"
          @click="openIndex = openIndex === index ? -1 : index"
        >
          {{ item.text }}
          <svg
            class="github-dropdown-caret"
            viewBox="0 0 16 16"
            width="12"
            height="12"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M12.78 5.22a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L3.22 6.28a.75.75 0 0 1 1.06-1.06L8 8.94l3.72-3.72a.75.75 0 0 1 1.06 0Z"
            />
          </svg>
        </button>

        <GithubDropdownTransition>
          <ul
            v-show="openIndex === index"
            class="github-navbar-dropdown"
          >
            <li
              v-for="child in children"
              :key="child.item.text ?? child.item.link"
            >
              <RouterLink
                class="github-navbar-dropdown-link"
                :class="{ active: child.isActive.value }"
                :to="child.href.value"
              >
                {{ child.item.text }}
              </RouterLink>
            </li>
          </ul>
        </GithubDropdownTransition>
      </template>

      <RouterLink
        v-else
        class="github-navbar-link"
        :class="{ active: self.isActive.value }"
        :to="self.href.value"
      >
        {{ item.text }}
      </RouterLink>
    </div>

    <div
      v-if="showLanguages"
      class="github-navbar-item"
    >
      <button
        type="button"
        class="github-navbar-link github-navbar-link-dropdown"
        :aria-expanded="openIndex === 'lang'"
        @click="openIndex = openIndex === 'lang' ? -1 : 'lang'"
      >
        {{ themeLocale.selectLanguageText ?? 'Languages' }}
        <svg
          class="github-dropdown-caret"
          viewBox="0 0 16 16"
          width="12"
          height="12"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M12.78 5.22a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L3.22 6.28a.75.75 0 0 1 1.06-1.06L8 8.94l3.72-3.72a.75.75 0 0 1 1.06 0Z"
          />
        </svg>
      </button>

      <GithubDropdownTransition>
        <ul
          v-show="openIndex === 'lang'"
          class="github-navbar-dropdown"
        >
          <li
            v-for="item in languageLinks"
            :key="item.link"
          >
            <RouterLink
              class="github-navbar-dropdown-link"
              :to="item.link"
            >
              {{ item.text }}
            </RouterLink>
          </li>
        </ul>
      </GithubDropdownTransition>
    </div>

    <slot />
  </nav>
</template>
