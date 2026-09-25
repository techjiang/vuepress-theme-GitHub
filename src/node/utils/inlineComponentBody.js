/**
 * Render the *body* of a container component as markdown.
 *
 * The problem this solves: a component written into a markdown file is handed to
 * Vue as an opaque block, so its body was never processed as markdown at all.
 * Authors wrote this — which is how the docs are written:
 *
 * ```md
 * <WNote type="tip" title="t">
 *   `themePlugins` 和 **bold**
 * </WNote>
 * ```
 *
 * …and every reader saw the backticks and the asterisks, literally, inside all
 * 43 notes and cards of this site.
 *
 * ## Why this runs before parsing
 *
 * The obvious place to fix this is after parsing: walk the token stream, find
 * the component, render its body. That does not work, and the reason is worth
 * recording — **a blank line inside the body splits it into separate tokens**:
 *
 * ```
 * <WNote>            html_block
 *                    paragraph_open
 * first para.        inline
 *                    paragraph_close        <- the blank line
 * second para.       inline
 * </WNote>           html_block
 * ```
 *
 * The body is therefore not one token to rewrite, and the opening and closing
 * tags are not even adjacent to it. Reassembling that reliably means writing a
 * markdown parser.
 *
 * Rewriting the *source* before the parser sees it has none of those problems:
 * the body is contiguous by definition. The rewritten body is then parsed as
 * ordinary markdown, alongside the rest of the page — which is also why the
 * result matches what an author expects.
 *
 * Only the listed components are touched. Anything else keeps its raw body,
 * because a component may genuinely want text as authored.
 */

/** Components whose body is markdown rather than literal text. */
export const INLINE_BODY_COMPONENTS = [
  'WNote',
  'WCard',
  'WDetails',
  'WStep',
  'WBadgeGroup',
  'WCardList',
  'WCards',
  'WSteps',
  'FriendLinks',
  'WMark',
]

/**
 * `<Name …>` … `</Name>` for one of the listed components.
 *
 * Deliberately not a general HTML parser: the paired form only, with no nested
 * component of the same name inside (which is what the docs use). The attribute
 * part is matched lazily up to the closing bracket of the tag, so a `>` inside
 * a value does not end the tag early.
 *
 * @param {string} name
 */
const blockPattern = (name) =>
  new RegExp(`(<${name}(?:\\s[^>]*)?>)([\\s\\S]*?)(</${name}\\s*>)`, 'gu')

/**
 * Remove the common leading indentation.
 *
 * Authors indent a component body to line it up with its own tags. That indent
 * is layout, not markdown, and it has to go before parsing: `- a` at the left
 * margin is a list item, while `  - a` under another item is a *nested* one, so
 * an indented list parsed as a single item containing the rest.
 *
 * Only whole spaces and tabs go, and only the amount every non blank line
 * shares, so a body indented further on purpose keeps its relative structure.
 *
 * The indentation *inside* a fenced code block is preserved: removing it would
 * silently reflow the code the author wrote.
 *
 * @param {string} body
 */
export const dedentBody = (body) => {
  const lines = body.split('\n')

  const isFence = (line) => /^\s*(?:```|~~~)/u.test(line)

  // The common indent is the smallest one among the lines that are not inside a
  // fence: the fence markers count (so the block as a whole moves with the
  // body), the code between them does not (its indentation is content).
  let insideFence = false
  const candidates = []

  for (const line of lines) {
    if (isFence(line)) insideFence = !insideFence
    if (!line.trim() || (insideFence && !isFence(line))) continue
    candidates.push(line.match(/^[ \t]*/u)[0].length)
  }

  const common = candidates.length ? Math.min(...candidates) : 0
  if (!common) return body

  // Every line loses the same amount, capped at what it actually has. The code
  // inside a fence loses it too, so a line stays indented relative to its own
  // block exactly as the author wrote it.
  return lines
    .map((line) => {
      const own = line.match(/^[ \t]*/u)[0].length
      return line.trim() ? line.slice(Math.min(common, own)) : line
    })
    .join('\n')
}

/**
 * Render one body through the markdown renderer.
 *
 * `renderInline` is deliberately *not* used. A body may mix prose with a list, a
 * fence or a table, and `renderInline` flattens all of those into one run of
 * text — a list inside a note came out as the literal `- a - b`. `render`
 * handles both shapes; the only difference for pure prose is a wrapping `<p>`,
 * which is removed again so the component's own element stays the block.
 *
 * @param {import('markdown-it')} md
 * @param {string} body
 */
export const renderBody = (md, body) => {
  const rendered = md.render(dedentBody(body).trim()).trim()
  return unwrapParagraph(rendered)
}

/**
 * Strip a single wrapping `<p>…</p>`.
 *
 * Only when the whole body is one paragraph. A greedy `^<p>(.*)</p>$` also
 * matches a multi block body such as `<p>a</p><pre>x</pre><p>b</p>`, where it
 * would delete everything between the first and last tag — which is exactly the
 * bug this guard exists to prevent.
 *
 * @param {string} html
 */
const unwrapParagraph = (html) => {
  const trimmed = html.trim()
  if (!trimmed.startsWith('<p>') || !trimmed.endsWith('</p>')) return html

  // Count the top level blocks: a `<p>` opens one, its matching `</p>` closes
  // it. If the counter never returns to zero inside the string, the whole body
  // is that single paragraph and unwrapping is safe. `<pre>` is skipped because
  // its content is escaped but may still contain `<`.
  let depth = 0
  let inPre = 0
  let blocks = 0
  const tag = /<\/?([a-z][a-z0-9-]*)[^>]*>/giu
  let match

  while ((match = tag.exec(trimmed))) {
    const name = match[1].toLowerCase()
    const isClose = match[0][1] === '/'

    if (name === 'pre') {
      inPre += isClose ? -1 : 1
      continue
    }
    if (inPre > 0 || name !== 'p') continue

    depth += isClose ? -1 : 1
    if (depth === 0) blocks += 1
  }

  if (blocks !== 1) return html
  return trimmed.slice(3, -4)
}

/**
 * Rewrite every listed component body in a markdown source string.
 *
 * Exported for the tests: the transformation is pure, so it can be asserted
 * without booting VuePress.
 *
 * @param {import('markdown-it')} md
 * @param {string} source
 * @returns {string}
 */
export const renderComponentBodies = (md, source) => {
  let result = String(source)

  for (const name of INLINE_BODY_COMPONENTS) {
    result = result.replace(blockPattern(name), (match, open, body, close) => {
      const trimmed = body.trim()

      // An empty body, or one that is already markup: a nested component (or a
      // raw HTML child) belongs to Vue, not to markdown.
      if (!trimmed || trimmed.startsWith('<')) return match

      return `${open}${renderBody(md, body)}${close}`
    })
  }

  return result
}

/**
 * The markdown-it plugin.
 *
 * Registered as the very first core rule, so the source is rewritten before the
 * block parser runs and the rendered body becomes ordinary markdown — see the
 * note at the top of this file for why it cannot be done afterwards.
 *
 * @param {import('markdown-it')} md
 */
export const inlineComponentBodyPlugin = (md) => {
  md.core.ruler.before('normalize', 'github_inline_component_body', (state) => {
    // Nothing to do unless one of the components is actually used.
    if (!INLINE_BODY_COMPONENTS.some((name) => state.src.includes(`<${name}`))) return

    state.src = renderComponentBodies(md, state.src)
  })
}
