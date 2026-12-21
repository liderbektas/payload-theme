import { describe, expect, it } from 'vitest'

import type { IconNode } from '../components/Icon/iconNode.js'

import { blockIconsToCss, iconNodeToSvg } from './blockIcons.js'

const quote: IconNode = [
  ['path', { d: 'M16 3a2 2 0 0 0-2 2', key: 'rib7q0' }],
  ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
]

describe('iconNodeToSvg', () => {
  it("serializes lucide geometry as a 24×24 stroke SVG, without React's keys", () => {
    const svg = iconNodeToSvg(quote)
    expect(svg).toMatch(/^<svg xmlns='http:\/\/www\.w3\.org\/2000\/svg' viewBox='0 0 24 24'/)
    expect(svg).toContain("stroke-width='2'")
    expect(svg).toContain("<path d='M16 3a2 2 0 0 0-2 2'/><circle cx='12' cy='12' r='10'/></svg>")
    expect(svg).not.toContain('key')
  })
})

describe('blockIconsToCss', () => {
  it('is empty when no block icons are set', () => {
    expect(blockIconsToCss({}, {})).toBe('')
  })

  it('sets --pt-block-ico per slug, as a layered SVG data URL', () => {
    const css = blockIconsToCss({ quote: 'quote', testimonial: 'quote' }, { quote })
    expect(css).toMatch(/^@layer payload \{/)
    expect(css).toContain(':root .blocks-field__block-pill.blocks-field__block-pill-quote {')
    expect(css).toContain(':root .blocks-field__block-pill.blocks-field__block-pill-testimonial {')
    const url = css.match(/--pt-block-ico: url\("data:image\/svg\+xml,([^"]+)"\);/)?.[1]
    expect(url && decodeURIComponent(url)).toBe(iconNodeToSvg(quote))
  })

  it('skips names without geometry, keeping the stylesheet icon', () => {
    const css = blockIconsToCss({ quote: 'quote', gallery: 'not-a-lucide-icon' }, { quote })
    expect(css).toContain('blocks-field__block-pill-quote')
    expect(css).not.toContain('gallery')
    expect(blockIconsToCss({ gallery: 'not-a-lucide-icon' }, {})).toBe('')
  })
})
