<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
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

/** The button and its dropdown live in the same wrapper, so one ref is enough. */
const items = ref([])

watch(
  () => route.path,
  () => {
    openIndex.value = -1
    emit('navigate')
  },
)

/**
 * A dropdown opened by a button is a menu, so it has to behave like one:
 * Escape and a click outside both close it. Without either, the only way out
 * was to press the button again — and on the mobile drawer the panel stayed
 * open across the page it just navigated to.
 */
const closeDropdowns = () => {
  openIndex.value = -1
}

const onDocumentPointerDown = (event) => {
  if (openIndex.value === -1) return
  if (!(event.target instanceof Element)) return
  // Path contains the shadow DOM too, which `contains` misses in a component.
  const within = items.value.some((element) => element?.contains(event.target))
  if (!within) closeDropdowns()
}

const onKeydown = (event) => {
  if (event.key === 'Escape' && openIndex.value !== -1) {
    event.stopPropagation()
    closeDropdowns()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown, true)
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown, true)
  document.removeEventListener('keydown', onKeydown)
})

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
      :ref="(element) => (items[index] = element)"
      class="github-navbar-item"
    >
      <template v-if="children.length">
        <button
          type="button"
          class="github-navbar-link github-navbar-link-dropdown"
          :class="{ active: children.some((child) => child.isActive.value) }"
          :aria-expanded="openIndex === index"
          :aria-haspopup="true"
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
        :aria-haspopup="true"
        :aria-label="themeLocale.selectLanguageAriaLabel ?? 'Select language'"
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
              :class="{ active: item.active }"
              :to="item.link"
              :aria-current="item.active ? 'true' : undefined"
            >
              <svg
                v-if="item.active"
                class="github-navbar-dropdown-check"
                viewBox="0 0 16 16"
                width="14"
                height="14"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"
                />
              </svg>
              {{ item.text }}
            </RouterLink>
          </li>
        </ul>
      </GithubDropdownTransition>
    </div>

    <slot />
  </nav>
</template>
