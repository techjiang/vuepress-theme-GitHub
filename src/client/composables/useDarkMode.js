import { usePreferredDark, useStorage } from '@vueuse/core'
import { inject, onMounted, provide, ref, watch } from 'vue'

const darkModeSymbol = Symbol('githubThemeDarkMode')

/**
 * Persisted color scheme, following GitHub's own precedence: an explicit user
 * choice beats the system preference, and only `light`/`dark` are stored.
 */
export const setupDarkMode = () => {
  const preferredDark = usePreferredDark()
  const isDarkMode = useStorage('github-theme-color-scheme', preferredDark.value)

  provide(darkModeSymbol, isDarkMode)

  const applyTheme = (value) => {
    const attr = value ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', attr)
    // Color mode aware assets and native form controls rely on the class too.
    document.documentElement.classList.toggle('dark', value)
  }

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
