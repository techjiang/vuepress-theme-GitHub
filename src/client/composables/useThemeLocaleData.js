import { useThemeLocaleData as useThemeLocaleDataBase } from '@vuepress/plugin-theme-data/client'

/**
 * Theme options for the current locale, already merged with the root defaults
 * by `@vuepress/plugin-theme-data`.
 */
export const useThemeLocaleData = () => useThemeLocaleDataBase()
