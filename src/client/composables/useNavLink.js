import { useRoute, useRouteLocale, useSiteData } from 'vuepress/client'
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
export const isActiveNavLink = (routePath, link, routeLocale) => {
  if (!link) return false

  // Active matching has to resolve the link exactly the way the component
  // renders it, or a link inside `/zh/` highlights the English section instead
  // of itself.
  const target = resolveHref(link, routeLocale)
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
  const routeLocale = useRouteLocale()

  const isActive = computed(() => {
    if (item.activeMatch) return new RegExp(item.activeMatch, 'u').test(route.path)
    return isActiveNavLink(route.path, item.link, routeLocale.value)
  })

  // Resolved against the locale the link is rendered in, so a navbar written as
  // `/guide/` inside `/zh/` lands on `/zh/guide/` instead of leaving the locale.
  const href = computed(() => resolveHref(item.link, routeLocale.value))

  return { isActive, href }
}

/**
 * Language switcher entries, derived from the site locales.
 *
 * Each entry carries `active` for the locale the reader is currently in. A
 * dropdown that lists four languages and marks none of them makes the reader
 * open the menu to find out where they already are — and since the entries are
 * sorted by declaration rather than by language, "where they are" is not
 * guessable from position.
 *
 * The comparison uses VuePress' own resolution (`useRouteLocale`), not the raw
 * path, so a page in a nested locale is attributed to the longest matching
 * prefix — the same rule that decides which locale's options it renders with.
 * `/zh/guide/` belongs to `/zh/`, never to `/`.
 */
export const useLanguageLinks = () => {
  const site = useSiteData()
  const routeLocale = useRouteLocale()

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
      .filter(({ text }) => Boolean(text))
      .map((entry) => ({
        ...entry,
        // `routeLocale` is normalised to a trailing slash by VuePress.
        active: normaliseLocale(entry.link) === normaliseLocale(routeLocale.value || '/'),
      })),
  )
}

/** `/zh` and `/zh/` name the same locale; compare them as one string. */
const normaliseLocale = (path) => {
  const value = String(path ?? '/').replace(/\/*$/u, '')
  return value === '' ? '/' : value
}
