<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vuepress/client'
import { countTags, filterPosts } from '../../utils/filterPosts.js'
import { useThemeLocaleData } from '../../composables/useThemeLocaleData.js'

/**
 * Filter bar of a blog listing.
 *
 * The component owns the criteria and reports the filtered list back, so the
 * listing only has to render what it is handed. The query is mirrored into the
 * URL (`?q=`) on every change: a filtered listing is then linkable, and a
 * reload or a share keeps it. The mirroring is one way — the route is the
 * source of truth for the initial value only — because writing the route on
 * every keystroke would push a history entry per character.
 */
const props = defineProps({
  posts: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['update:filtered', 'update:active'])

const route = useRoute()
const router = useRouter()
const themeLocale = useThemeLocaleData()

const labels = computed(() => themeLocale.value.blog?.filter ?? {})

/**
 * Initial query from `?q=`, read once.
 *
 * `Array.isArray` because a repeated parameter (`?q=a&q=b`) arrives as an
 * array, and `useRoute().query` values are already decoded.
 */
const initialQuery = (() => {
  const value = route.query?.q
  const text = Array.isArray(value) ? value[0] : value
  return typeof text === 'string' ? text : ''
})()

const query = ref(initialQuery)
const selectedTags = ref([])
const stickyOnly = ref(false)

const tags = computed(() => countTags(props.posts))

const hasFilters = computed(
  () => Boolean(query.value.trim()) || selectedTags.value.length > 0 || stickyOnly.value,
)

const filtered = computed(() =>
  filterPosts(props.posts, {
    query: query.value,
    tags: selectedTags.value,
    stickyOnly: stickyOnly.value,
  }),
)

watch(
  filtered,
  (value) => emit('update:filtered', value),
  { immediate: true },
)

// The listing needs to know whether *any* criterion is on, not just that the
// list got shorter: a query that matches everything is still a filter (it
// disables paging), and a query that matches nothing must not fall back to
// "no posts yet" as if the site were empty.
watch(
  hasFilters,
  (value) => emit('update:active', value),
  { immediate: true },
)

/**
 * Reflect the query in the address bar without adding a history entry.
 *
 * `replace` rather than `push`: typing in a filter is not navigation, and a
 * back button that walks through every prefix of a word is worse than useless.
 * An empty query drops the parameter instead of leaving `?q=` behind.
 */
const syncQuery = () => {
  const next = { ...route.query }
  if (query.value.trim()) next.q = query.value.trim()
  else delete next.q

  const current = route.query?.q ?? ''
  const nextValue = next.q ?? ''
  if (String(current) === nextValue) return

  router.replace({ path: route.path, query: next })
}

watch(query, syncQuery)

const toggleTag = (name) => {
  const index = selectedTags.value.indexOf(name)
  if (index === -1) selectedTags.value = [...selectedTags.value, name]
  else selectedTags.value = selectedTags.value.filter((tag) => tag !== name)
}

const isActive = (name) => selectedTags.value.includes(name)

const clear = () => {
  query.value = ''
  selectedTags.value = []
  stickyOnly.value = false
}

const resultCount = computed(() =>
  String(labels.value.resultCount ?? ':count post(s)').replace(
    ':count',
    String(filtered.value.length),
  ),
)
</script>

<template>
  <div
    class="github-post-filter"
    role="search"
    :aria-label="labels.label ?? 'Filter posts'"
  >
    <div class="github-post-filter-row">
      <label class="github-post-filter-search">
        <span class="github-post-filter-search-icon" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="14" height="14">
            <path
              fill="currentColor"
              d="M10.68 11.74a6 6 0 0 1-7.922-8.982 6 6 0 0 1 8.982 7.922l3.04 3.04a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215ZM11.5 7a4.499 4.499 0 1 0-8.997 0A4.499 4.499 0 0 0 11.5 7Z"
            />
          </svg>
        </span>
        <span class="github-visually-hidden">{{ labels.search ?? 'Search posts' }}</span>
        <input
          v-model="query"
          class="github-post-filter-input"
          type="search"
          autocomplete="off"
          :placeholder="labels.searchPlaceholder ?? 'Search title, excerpt or tag'"
          @keydown.enter.prevent
        />
      </label>

      <label class="github-post-filter-sticky">
        <input
          v-model="stickyOnly"
          type="checkbox"
        />
        {{ labels.stickyOnly ?? 'Pinned only' }}
      </label>

      <button
        v-if="hasFilters"
        type="button"
        class="github-post-filter-clear"
        @click="clear"
      >
        {{ labels.clear ?? 'Clear filters' }}
      </button>
    </div>

    <ul
      v-if="tags.length"
      class="github-post-filter-tags"
      :aria-label="labels.tags ?? 'Tags'"
    >
      <li
        v-for="tag in tags"
        :key="tag.name"
      >
        <button
          type="button"
          class="github-tag github-tag-filter"
          :class="{ active: isActive(tag.name) }"
          :aria-pressed="isActive(tag.name)"
          @click="toggleTag(tag.name)"
        >
          {{ tag.name }}
          <span class="github-tag-count">{{ tag.count }}</span>
        </button>
      </li>
    </ul>

    <p
      class="github-post-filter-count"
      role="status"
      aria-live="polite"
    >
      {{ resultCount }}
    </p>
  </div>
</template>
