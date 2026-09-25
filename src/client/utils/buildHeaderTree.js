/**
 * Turn a flat heading list into a tree that follows the document structure.
 *
 * A reader scans the table the way they scan the page: a deeper heading belongs
 * to the shallower one above it. Rendering every level as a flat list loses
 * that, and indenting by CSS alone does not survive a jump from `h2` to `h4`.
 *
 * The rule mirrors what GitHub does: a heading is nested under the nearest
 * *previous* heading, wherever the level goes up or down, so a document that
 * starts at `h3` still nests correctly instead of forming a broken tree.
 *
 * @param {Array<{ level: number, slug: string, title: string }>} headers
 * @returns {Array<object>} roots, each with `children`
 */
export const buildHeaderTree = (headers = []) => {
  const roots = []
  const stack = []

  for (const header of headers) {
    const node = { ...header, children: [] }

    while (stack.length && stack[stack.length - 1].level >= node.level) stack.pop()

    if (stack.length) stack[stack.length - 1].children.push(node)
    else roots.push(node)

    stack.push(node)
  }

  return roots
}
