import { useRoute, useSiteData, useRouteLocale } from 'vuepress/client'
import { computed } from 'vue'
import { resolveHref } from '../utils/resolveHref.js'

/**
 * Normalise a route path so `/guide/` and `/guide/index.html` compare equal.
 */
const normalize = (path) => {
  const withoutHtml = path.replace(/\.html$/u, '')
  return withoutHtml.replace(/(?:index)?\/$/u, '')
}

/**
 * Whether the current route matches a link, taking nested routes into account
 * (`/guide/` stays active for `/guide/setup.html`).
 */
export const isActiveNavLink = (routePath, link) => {
  if (!link) return false

  const target = resolveHref(link)
  if (!target || /^[a-z][a-z0-9+.-]*:/iu.test(target)) return false

  const [targetPath] = target.split(/[#?]/u)
  const current = normalize(routePath)
  const normalizedTarget = normalize(targetPath)

  return (
    current === normalizedTarget ||
    (normalizedTarget !== '' && current.startsWith(`${normalizedTarget}/`))
  )
}

/**
 * Resolve a navbar item into an href plus active state.
 */
export const useNavLink = (item) => {
  const route = useRoute()

  const isActive = computed(() => {
    if (item.activeMatch) return new RegExp(item.activeMatch, 'u').test(route.path)
    return isActiveNavLink(route.path, item.link)
  })

  const href = computed(() => resolveHref(item.link))

  return { isActive, href }
}

/**
 * Language switcher entries, derived from the site locales.
 */
export const useLanguageLinks = () => {
  const routeLocale = useRouteLocale()
  const site = useSiteData()

  return computed(() =>
    Object.entries(site.value?.locales ?? {})
      .filter(([path]) => path !== '/')
      .map(([path, { lang, title }]) => ({
        text: title ?? lang ?? path,
        link: path,
      }))
      .concat(
        Object.keys(site.value?.locales ?? {}).includes('/')
          ? [
              {
                text: site.value.locales['/']?.title ?? 'English',
                link: '/',
              },
            ]
          : [],
      )
      .filter(({ text }) => Boolean(text)),
  )
}
