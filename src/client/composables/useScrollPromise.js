import { ref } from 'vue'

/**
 * Gate route scrolling until the page transition finishes, so the browser does
 * not scroll to an anchor on a page that is still animating out.
 */
export const useScrollPromise = () => {
  const scrollPromise = ref(null)

  const resolveScrollPromise = () => {
    scrollPromise.value?.()
    scrollPromise.value = null
  }

  const wait = () =>
    new Promise((resolve) => {
      scrollPromise.value = resolve
    })

  return { wait, resolveScrollPromise }
}

export const scrollPromise = useScrollPromise()
