import { usePreferredDark, useStorage } from '@vueuse/core'
import { inject, onMounted, provide, ref, watch } from 'vue'

const darkModeSymbol = Symbol('githubThemeDarkMode')

const STORAGE_KEY = 'github-theme-color-scheme'

const applyTheme = (isDark) => {
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  // Color mode aware assets and native form controls rely on the class too.
  document.documentElement.classList.toggle('dark', isDark)
}

/**
 * Persisted color scheme, following GitHub's own precedence: an explicit user
 * choice beats the system preference.
 */
export const setupDarkMode = () => {
  const preferredDark = usePreferredDark()
  const isDarkMode = useStorage(STORAGE_KEY, preferredDark.value)

  provide(darkModeSymbol, isDarkMode)

  onMounted(() => applyTheme(isDarkMode.value))
  watch(isDarkMode, applyTheme)
}

export const useDarkMode = () => inject(darkModeSymbol, ref(false))

export const useToggleDarkMode = () => {
  const isDarkMode = useDarkMode()

  return {
    isDarkMode,
    toggle: () => {
      isDarkMode.value = !isDarkMode.value
    },
  }
}
