<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoutePath } from 'vuepress/client'
import { useThemeLocaleData } from '../composables/useThemeLocaleData.js'

/**
 * Language badge and copy button for every highlighted code block on the page.
 *
 * The markdown renderer emits `<div class="language-x"><pre><code>`, and the
 * `copyCode` plugin adds its own button, but neither says *which* language the
 * fence declared. Annotating the DOM after navigation keeps this working for
 * every renderer (shiki, prismjs, a plugin the site swaps in) without owning the
 * code fence.
 *
 * All of it is client only: during SSR there are no code blocks in the DOM and
 * the annotation is decorative, so it must not change the server markup or
 * hydration would mismatch.
 *
 * A single delegated click listener handles every button, so a page with two
 * hundred snippets does not register two hundred handlers.
 */
const themeLocale = useThemeLocaleData()
const routePath = useRoutePath()

const enabled = computed(() => themeLocale.value.codeBlockLanguage !== false)
const copyLabel = computed(() => themeLocale.value.codeBlockLabel ?? 'Copy code')
const copiedLabel = computed(() => themeLocale.value.codeBlockCopied ?? 'Copied')

const copiedTimer = ref(null)

/** Copy `text`, then flip the button's label for a moment. */
const copy = async (button, text) => {
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text)
    else legacyCopy(text)

    button.textContent = copiedLabel.value
    button.classList.add('is-copied')

    clearTimeout(copiedTimer.value)
    copiedTimer.value = setTimeout(() => {
      button.textContent = copyLabel.value
      button.classList.remove('is-copied')
    }, 2000)
  } catch {
    // A denied clipboard permission is not worth an error banner: the reader can
    // still select the text by hand.
  }
}

/** `document.execCommand` fallback for a non secure context (`http://`). */
const legacyCopy = (text) => {
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  document.execCommand('copy')
  document.body.removeChild(area)
}

const onClick = (event) => {
  const button = event.target.closest?.('.github-code-copy')
  if (!button) return

  const code = button.parentElement?.querySelector('pre > code, pre code')
  if (code) copy(button, code.textContent ?? '')
}

/**
 * The element to decorate for a code block, and the language it declares.
 *
 * A highlighter wraps the fence in `<div class="language-x"><pre><code>`, while
 * a plain markdown renderer (or a site that turns the highlighter off) emits
 * `<pre><code class="language-x">` with no wrapper. Both shapes have to work:
 * anchoring on the `div` alone silently dropped the copy button on any site
 * without a highlighter, which is exactly the configuration the fixture tests.
 */
const blockOf = (code) => {
  const wrapper = code.closest('div[class*="language-"]')
  const pre = code.closest('pre')

  return {
    element: wrapper && wrapper.contains(code) ? wrapper : pre,
    language: [...code.classList]
      .find((name) => name.startsWith('language-'))
      ?.slice('language-'.length),
  }
}

/** Annotate every block on the page that does not carry the controls yet. */
const annotate = () => {
  if (!enabled.value || typeof document === 'undefined') return

  for (const code of document.querySelectorAll('.github-markdown-body pre > code')) {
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

    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'github-code-copy'
    button.textContent = copyLabel.value
    element.append(button)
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

// Registered in `onMounted`, not during setup: setup also runs on the server,
// where `window` does not exist.
onMounted(() => {
  window.addEventListener('click', onClick)
  schedule()
})

onUnmounted(() => {
  window.removeEventListener('click', onClick)
  cancelAnimationFrame(frame)
  clearTimeout(copiedTimer.value)
})
</script>

<template>
  <span
    v-if="false"
    class="github-code-blocks"
  />
</template>
