import { usePreferredDark } from '@vueuse/core'
import { inject, onMounted, provide, ref, watch } from 'vue'

const darkModeSymbol = 'githubThemeDarkMode'

/** Must stay in sync with the inline script in `templates/*.html`. */
const STORAGE_KEY = 'github-theme-color-scheme'

/** Must stay in sync with the inline script in `templates/*.html` too. */
const applyTheme = (isDark) => {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  // Color mode aware assets and native form controls rely on the class too.
  document.documentElement.classList.toggle('dark', isDark)
}

/** What the inline template script resolved before the first paint. */
const initialTheme = () =>
  typeof document === 'undefined'
    ? false
    : document.documentElement.getAttribute('data-theme') === 'dark'

/**
 * Persisted color scheme, following GitHub's own precedence: an explicit user
 * choice beats the system preference.
 *
 * Persistence is written by hand instead of through `useStorage`: the stored
 * value has to be read *before the first render* (so the server-rendered markup
 * already matches what the inline script painted) and written on every change,
 * which is a two line contract that `useStorage` makes surprisingly easy to get
 * subtly wrong — a lazily initialised ref silently drops the first write.
 */
export const setupDarkMode = () => {
  const preferredDark = usePreferredDark()

  // Read the stored choice once, synchronously, on the client. During SSR the
  // scheme is always light, which is what the template painted there.
  const stored = ref(false)
  if (typeof localStorage !== 'undefined') {
    const raw = localStorage.getItem(STORAGE_KEY)
    stored.value = raw === null ? false : raw === 'true'
  }

  // Whether the reader has ever chosen a scheme. When they have not, the theme
  // keeps following the system.
  const hasChoice = ref(typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY) !== null)

  // The value every component renders from. It starts at what the server and
  // the inline script agreed on, so hydration patches nothing; `onMounted`
  // adopts the stored value, which is identical on the first load and only
  // differs in the rare case of a system preference that changed between the
  // inline script and hydration.
  const isDarkMode = ref(initialTheme())
  const ready = ref(false)

  provide(darkModeSymbol, isDarkMode)

  onMounted(() => {
    ready.value = true
    if (hasChoice.value) isDarkMode.value = stored.value
    applyTheme(isDarkMode.value)
  })

  watch(isDarkMode, (isDark, previous) => {
    applyTheme(isDark)

    // Before mount the ref only mirrors the DOM, so writing here would persist a
    // value the reader never chose.
    if (!ready.value || isDark === previous) return

    hasChoice.value = true
    stored.value = isDark
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, String(isDark))
  })

  // The system preference only matters while the reader has not chosen one.
  watch(preferredDark, (value) => {
    if (ready.value && !hasChoice.value) isDarkMode.value = value
  })
}

export const useDarkMode = () => inject(darkModeSymbol, ref(false))

export const useToggleDarkMode = () => {
  const isDarkMode = useDarkMode()

  return {
    isDarkMode,
    // The watcher above applies the scheme and persists it.
    toggle: () => {
      isDarkMode.value = !isDarkMode.value
    },
  }
}

export { applyTheme, STORAGE_KEY }
