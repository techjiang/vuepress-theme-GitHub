import { usePreferredDark } from '@vueuse/core'
import { inject, onMounted, provide, ref, watch } from 'vue'

const darkModeSymbol = 'githubThemeDarkMode'

/** Must stay in sync with the inline script in `templates/*.html`. */
const STORAGE_KEY = 'github-theme-color-scheme'

/**
 * Writing the key back on every visit changes *nothing* for a reader who never
 * touched the toggle, and it means the theme can no longer tell "no choice yet"
 * from "chose light". Only an explicit toggle writes.
 */
const safeStorage = () => {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    // Safari in a private window throws on access rather than returning null.
    return null
  }
}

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
 * Read the stored scheme once, synchronously.
 *
 * Reading it lazily is what causes the flash this whole module exists to avoid:
 * the server renders light, the client's first render would also be light, and
 * only after mount would it switch to the reader's dark choice.
 */
const readStored = () => {
  const storage = safeStorage()
  const raw = storage?.getItem(STORAGE_KEY) ?? null
  return { stored: raw === 'true', hasChoice: raw !== null, raw }
}

/**
 * Persisted color scheme, following GitHub's own precedence: an explicit user
 * choice beats the system preference.
 *
 * Persistence is written by hand instead of through `useStorage`: the stored
 * value has to be read *before the first render* (so the client's markup already
 * matches what the inline script painted) and written on every change, which is
 * a two line contract `useStorage` makes surprisingly easy to get subtly wrong
 * — a lazily initialised ref silently drops the first write.
 */
export const setupDarkMode = () => {
  const preferredDark = usePreferredDark()
  const { stored: storedValue, hasChoice: storedChoice } = readStored()

  /** The reader's persisted choice. */
  const stored = ref(storedValue)
  /** Whether the reader has ever chosen a scheme. */
  const hasChoice = ref(storedChoice)

  // During SSR the scheme is always light — that is what the template painted
  // and what `initialTheme()` reports on the client before hydration, so the
  // two agree and hydration patches nothing.
  const isDarkMode = ref(initialTheme())

  /**
   * `false` during setup, `true` from `onMounted` on.
   *
   * The watcher below uses it to tell "the reader toggled something" from "the
   * ref is catching up with what the inline script already painted" — writing
   * the second case would persist a choice nobody made.
   */
  const ready = ref(false)

  provide(darkModeSymbol, isDarkMode)

  onMounted(() => {
    ready.value = true
    // The inline script and the stored value are normally identical; they only
    // differ when the system preference changed between the two, or on the very
    // first visit with `prefers-color-scheme: dark`.
    if (hasChoice.value) isDarkMode.value = stored.value
    else if (preferredDark.value !== isDarkMode.value) isDarkMode.value = preferredDark.value

    applyTheme(isDarkMode.value)
  })

  watch(isDarkMode, (isDark, previous) => {
    applyTheme(isDark)

    if (!ready.value || isDark === previous) return

    hasChoice.value = true
    stored.value = isDark
    safeStorage()?.setItem(STORAGE_KEY, String(isDark))
  })

  // The system preference only matters while the reader has not chosen one.
  watch(preferredDark, (value) => {
    if (ready.value && !hasChoice.value) isDarkMode.value = value
  })

  // Two open tabs should not disagree about the scheme.
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEY) return
      const value = event.newValue
      hasChoice.value = value !== null
      stored.value = value === 'true'
      if (value !== null) isDarkMode.value = value === 'true'
    })
  }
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
