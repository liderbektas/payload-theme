/**
 * Per-block-type icons (`blocks.icons`), as CSS.
 *
 * The stylesheet draws each block row's icon as a mask from `--pt-block-ico`,
 * set per slug on `.blocks-field__block-pill-<slug>`. This turns the lucide
 * names from the options into those declarations, with the geometry the
 * plugin loaded at init inlined as SVG data URLs, so no icon is fetched or
 * rendered on the client.
 */

import type { IconNode } from '../components/Icon/iconNode.js'

/** lucide's own SVG defaults: a 24×24 stroke icon. The color is irrelevant, it's a mask. */
const SVG_ATTRIBUTES =
  "xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'"

/** Serialize lucide geometry to standalone SVG markup (React's `key` dropped). */
export const iconNodeToSvg = (node: IconNode): string => {
  const children = node
    .map(([tag, attributes]) => {
      const attrs = Object.entries(attributes)
        .filter(([name]) => name !== 'key')
        .map(([name, value]) => ` ${name}='${value}'`)
        .join('')
      return `<${tag}${attrs}/>`
    })
    .join('')
  return `<svg ${SVG_ATTRIBUTES}>${children}</svg>`
}

/** Render the `blocks.icons` CSS — `''` when nothing resolves, so nothing changes by default. */
export function blockIconsToCss(
  icons: Record<string, string>,
  nodes: Record<string, IconNode>,
): string {
  const rules = Object.entries(icons).flatMap(([slug, name]) => {
    const node = nodes[name]
    // an unknown name keeps the stylesheet's icon for the slug
    if (!node) return []
    const url = `url("data:image/svg+xml,${encodeURIComponent(iconNodeToSvg(node))}")`
    // `:root` outranks the stylesheet's `.blocks-field__block-pill.pill--style-light`
    // default and its built-in slugs, wherever this <style> lands in the document
    return [
      `  :root .blocks-field__block-pill.blocks-field__block-pill-${slug} {\n    --pt-block-ico: ${url};\n  }`,
    ]
  })
  return rules.length > 0 ? `@layer payload {\n${rules.join('\n')}\n}` : ''
}
