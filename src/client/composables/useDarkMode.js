import { usePreferredDark, useStorage } from '@vueuse/core'
import { onMounted, inject, provide, ref, watch } from 'vue'

const darkModeSymbol = 'githubThemeDarkMode'

const STORAGE_KEY = 'github-theme-color-scheme'

/** Must stay in sync with the inline script in `templates/*.html`. */
const applyTheme = (isDark) => {
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  // Color mode aware assets and native form controls rely on the class too.
  document.documentElement.classList.toggle('dark', isDark)
}

/**
 * Persisted color scheme, following GitHub's own precedence: an explicit user
 * choice beats the system preference.
 *
 * `useStorage` serialises with `JSON.stringify`, which is exactly what the
 * inline script in the templates parses back — that script paints the right
 * scheme before first paint, so this composable only has to keep it in sync
 * afterwards.
 */
export const setupDarkMode = () => {
  const preferredDark = usePreferredDark()
  const isDarkMode = useStorage(STORAGE_KEY, preferredDark.value)

  provide(darkModeSymbol, isDarkMode)

  // The document is only touched on the client: during SSR there is no
  // `document`, and the inline script already painted the stored scheme.
  onMounted(() => applyTheme(isDarkMode.value))
  watch(isDarkMode, (isDark) => {
    if (typeof document === 'undefined') return
    applyTheme(isDark)
  })
}

export const useDarkMode = () => inject(darkModeSymbol, ref(false))

export const useToggleDarkMode = () => {
  const isDarkMode = useDarkMode()

  return {
    isDarkMode,
    // `setupDarkMode` watches the ref, so only the value changes here.
    toggle: () => {
      isDarkMode.value = !isDarkMode.value
    },
  }
}

export { applyTheme }
