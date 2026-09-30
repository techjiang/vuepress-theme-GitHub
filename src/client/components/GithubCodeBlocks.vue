<script setup>
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoutePath } from 'vuepress/client'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

/**
 * Language badge for every code block on the page.
 *
 * The markdown renderer emits `<div class="language-x"><pre><code>`, but never
 * says *which* language the fence declared anywhere a reader can see. Annotating
 * the DOM after navigation keeps this working for every renderer (shiki,
 * prismjs, a plugin the site swaps in) without owning the code fence.
 *
 * The copy button is **not** added here: `@vuepress/plugin-copy-code` already
 * renders one at the top right, and the theme used to render a second one at the
 * bottom right of the same block — two controls doing the same thing in one
 * corner-pair, which is what "why are there two copy buttons?" was about. The
 * plugin owns that affordance; this component owns the language.
 *
 * Because the plugin's button sits at the top right, the badge goes to the top
 * *left*: at the top right the button covered it (the button carries
 * `z-index: 5`, the badge had `z-index: 1`), so the language was invisible on
 * hover — exactly when a reader is looking at the block.
 *
 * All of it is client only: during SSR there are no code blocks in the DOM and
 * the annotation is decorative, so it must not change the server markup or
 * hydration would mismatch.
 */
const themeLocale = useThemeLocaleData()
const routePath = useRoutePath()

const enabled = computed(() => themeLocale.value.codeBlockLanguage !== false)

/**
 * The language a fence declared, read off whichever element carries it.
 *
 * Three renderers, three places, and no shared contract:
 *   - a plain renderer emits `<pre><code class="language-js">`
 *   - shiki keeps that class on the `code` *and* names the wrapper
 *   - prismjs puts `language-<name>` and `data-ext` on the **wrapper** and
 *     leaves `<code>` bare
 *
 * Reading only the `code` element therefore lost the badge on a correctly
 * configured prismjs site, silently — the badge is decoration, so nothing
 * failed, it just was not there. `data-ext` is the last resort because it holds
 * the fence's own token rather than a normalised alias.
 */
const languageOf = (code, wrapper) => {
  for (const element of [code, wrapper]) {
    const match = element
      ? [...element.classList].find((name) => name.startsWith('language-'))
      : undefined
    if (match) return match.slice('language-'.length)
  }

  return wrapper?.dataset.ext
}

/**
 * The element to decorate for a code block.
 *
 * A highlighter wraps the fence in `<div class="language-x"><pre><code>`, while
 * a plain markdown renderer (or a site that turns the highlighter off) emits
 * `<pre><code class="language-x">` with no wrapper. Both shapes have to work:
 * anchoring on the `div` alone silently dropped the badge on any site without a
 * highlighter, which is exactly the configuration the fixture tests.
 */
const blockOf = (code) => {
  const wrapper = code.closest('div[class*="language-"]')
  const pre = code.closest('pre')

  return {
    element: wrapper && wrapper.contains(code) ? wrapper : pre,
    language: languageOf(code, wrapper),
  }
}

/** Annotate every block on the page that does not carry the badge yet. */
const annotate = () => {
  if (!enabled.value || typeof document === 'undefined') return

  for (const code of document.querySelectorAll(
    '.github-markdown-body pre > code, .github-markdown-body div[class*="language-"] code',
  )) {
    const { element, language } = blockOf(code)
    if (!element || element.dataset.githubAnnotated === 'true') continue

    element.dataset.githubAnnotated = 'true'
    element.classList.add('github-code-block')

    // Worth showing only when the fence declared a language: `plain` and `text`
    // are the renderer's "no language" markers.
    if (language && language !== 'plain' && language !== 'text') {
      const badge = document.createElement('span')
      badge.className = 'github-code-language'
      badge.textContent = language
      element.prepend(badge)
    }
  }
}

// `flush: 'post'` runs after the new page has rendered, and the extra frame
// leaves the code blocks of the *previous* route out of it.
let frame = 0
const schedule = () => {
  if (typeof window === 'undefined') return
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(annotate)
}

watch(enabled, schedule, { immediate: true, flush: 'post' })
watch(routePath, schedule, { flush: 'post' })

onMounted(schedule)
onUnmounted(() => cancelAnimationFrame(frame))
</script>

<template>
  <span
    v-if="false"
    class="github-code-blocks"
  />
</template>
