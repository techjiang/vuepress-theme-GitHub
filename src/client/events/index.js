/**
 * Tiny client side event bus.
 *
 * The navbar renders below 960px as a drawer that also contains the sidebar,
 * while the desktop sidebar is rendered by `Layout`. Both copies exist at the
 * same time in the tree, so state that has to be shared between them cannot live
 * in either component. Walking the DOM to find "the other one" would also break
 * on a theme that renders the sidebar twice on purpose (a drawer *and* a rail).
 *
 * The channel is deliberately narrow: only signals that already crossed a
 * component boundary live here, and nothing is persisted.
 */
export const createEmitter = () => {
  const listeners = new Set()

  return {
    /** Subscribe; returns the unsubscribe function. */
    on: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    emit: (payload) => {
      for (const listener of [...listeners]) listener(payload)
    },
  }
}

/**
 * Emitted when the reader activates a link inside the mobile drawer.
 *
 * The navbar already closes the drawer on any link click. The sidebar groups
 * listen too, because a group heading can *also* be a link: activating it
 * navigates and opens the group, and the drawer would otherwise stay open on
 * top of the page it just navigated to.
 */
export const drawerNavigate = createEmitter()

/** Close the mobile drawer. */
export const requestDrawerClose = () => drawerNavigate.emit()

/** Subscribe to drawer navigation. */
export const onDrawerNavigate = (listener) => drawerNavigate.on(listener)
