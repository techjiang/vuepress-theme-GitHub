<script setup>
defineProps({
  item: {
    type: Object,
    required: true,
  },
  activeId: {
    type: String,
    default: '',
  },
  expanded: {
    type: Set,
    required: true,
  },
})
</script>

<template>
  <li
    class="github-toc-item"
    :class="[`level-${item.level}`, { active: activeId === item.slug }]"
  >
    <a
      class="github-toc-link"
      :href="`#${item.slug}`"
      :aria-current="activeId === item.slug ? 'location' : undefined"
    >
      <span
        v-if="item.number"
        class="github-toc-number"
      >{{ item.number }}.</span>
      <!-- The title is the page's own rendered heading, `code` and `em`
           included; escaping it would show the markup instead of the text. -->
      <span
        class="github-toc-text"
        v-html="item.title"
      />
    </a>

    <!--
      A nested list is always in the DOM: the entry a reader clicked is inside
      it, and a link that only exists behind a disclosure would be unreachable
      by keyboard. The container is hidden instead, so the scroll spy can still
      measure every heading.
    -->
    <ul
      v-if="item.children.length"
      class="github-toc-list"
      :class="{ 'is-collapsed': !expanded.has(item.slug) }"
    >
      <GithubTocItem
        v-for="child in item.children"
        :key="child.slug"
        :item="child"
        :active-id="activeId"
        :expanded="expanded"
      />
    </ul>
  </li>
</template>
