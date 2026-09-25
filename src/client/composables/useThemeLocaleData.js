import { useThemeLocaleData as useThemeLocaleDataBase } from '@vuepress/plugin-theme-data/client'

/**
 * Theme options of the current locale.
 *
 * Delegates to the theme data plugin, which already merges the root locale
 * options with the current locale and provides the result.
 */
export const useThemeLocaleData = () => useThemeLocaleDataBase()
