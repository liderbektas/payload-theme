import { describe, expect, it } from 'vitest'

import { resolveOptions, THEME_PRESETS } from './options.js'
import { resolveFont } from './theme/index.js'

describe('resolveOptions — preset', () => {
  it('resolves to null when the option is omitted, leaving the plain defaults', () => {
    const { resolved } = resolveOptions({})
    expect(resolved.preset).toBeNull()
    expect(resolved.accent).toBe('#4f4ece')
    expect(resolved.radius).toBe('md')
    expect(resolved.font).toBe('default')
  })

  it('applies every part of a preset — accent, radius and font together', () => {
    for (const preset of THEME_PRESETS) {
      const { resolved } = resolveOptions({ preset: preset.key })
      expect(resolved.preset).toBe(preset.key)
      expect(resolved.accent).toBe(preset.accent)
      expect(resolved.radius).toBe(preset.radius)
      expect(resolved.font).toBe(preset.font)
      expect(resolved.surface.neutral).toBe(preset.neutral)
    }
  })

  it('lets explicit options override the preset, part by part', () => {
    const { resolved } = resolveOptions({ preset: 'ocean', accent: '#e30613' })
    expect(resolved.accent).toBe('#e30613')
    // untouched parts still come from Ocean
    expect(resolved.radius).toBe('lg')
    expect(resolved.font).toBe('inter')
    expect(resolved.preset).toBe('ocean')

    const radiusOverride = resolveOptions({ preset: 'swiss', radius: 'full' }).resolved
    expect(radiusOverride.radius).toBe('full')
    expect(radiusOverride.accent).toBe('#dc2626')
  })

  it("drives the radius tokens through the preset's radius", () => {
    const { cssVariables } = resolveOptions({ preset: 'swiss' }) // radius: 'none'
    expect(cssVariables?.['--pt-radius-ctl']).toBe('0px')
    expect(cssVariables?.['--pt-radius-card']).toBe('0px')
  })

  it('rejects an unknown preset by name, listing the valid ones', () => {
    expect(() => resolveOptions({ preset: 'soft' as 'zinc' })).toThrow(/Invalid preset: 'soft'/)
    expect(() => resolveOptions({ preset: 'soft' as 'zinc' })).toThrow(/zinc.*ocean/)
  })
})

describe('resolveOptions — font', () => {
  it("defaults to 'default' with no webfont URL", () => {
    const { resolved } = resolveOptions({})
    expect(resolved.font).toBe('default')
    expect(resolved.fontURL).toBeNull()
  })

  it('resolves built-in webfont keys to a Google Fonts URL', () => {
    for (const key of ['inter', 'geist'] as const) {
      const { resolved } = resolveOptions({ font: key })
      expect(resolved.font).toBe(key)
      expect(resolved.fontURL).toMatch(/^https:\/\/fonts\.googleapis\.com\/css2\?family=/)
    }
  })

  it('resolves pure-stack keys with no URL', () => {
    for (const key of ['helvetica', 'system'] as const) {
      const { resolved } = resolveOptions({ font: key })
      expect(resolved.fontURL).toBeNull()
      expect(resolveFont(key).stack).toBeTruthy()
    }
  })

  it('passes a custom font-family stack through verbatim', () => {
    const stack = "'Satoshi', sans-serif"
    const { resolved } = resolveOptions({ font: stack })
    expect(resolved.font).toBe(stack)
    expect(resolved.fontURL).toBeNull()
    expect(resolveFont(stack)).toEqual({ stack, url: null })
  })

  it('rejects an empty font string', () => {
    expect(() => resolveOptions({ font: '  ' })).toThrow(/font/)
  })
})

describe('resolveOptions — dashboard.widgets', () => {
  it('defaults to an empty widget list when the option is omitted', () => {
    expect(resolveOptions({}).resolved.dashboard.widgets).toEqual([])
    expect(resolveOptions({ dashboard: {} }).resolved.dashboard.widgets).toEqual([])
  })

  it('normalizes a bare component path string', () => {
    const { resolved } = resolveOptions({
      dashboard: { widgets: ['/components/LastLogin#LastLogin'] },
    })
    expect(resolved.dashboard.widgets).toEqual([
      { component: '/components/LastLogin#LastLogin', width: 'half' },
    ])
  })

  it('normalizes a { path, exportName } component object', () => {
    const component = { exportName: 'Stats', path: '/components/Stats' }
    const { resolved } = resolveOptions({ dashboard: { widgets: [component] } })
    expect(resolved.dashboard.widgets).toEqual([{ component, width: 'half' }])
  })

  it('keeps an explicit width from the { component, width } form', () => {
    const { resolved } = resolveOptions({
      dashboard: {
        widgets: [
          { component: '/components/Stats#Stats', width: 'full' },
          { component: '/components/Tiny#Tiny', width: 'third' },
          { component: '/components/Mid#Mid' },
        ],
      },
    })
    expect(resolved.dashboard.widgets.map((w) => w.width)).toEqual(['full', 'third', 'half'])
  })

  it('rejects invalid widget entries with a clear error', () => {
    expect(() => resolveOptions({ dashboard: { widgets: ['' as string] } })).toThrow(
      /dashboard\.widgets\[0\]/,
    )
    expect(() =>
      resolveOptions({ dashboard: { widgets: [{ component: 42 as unknown as string }] } }),
    ).toThrow(/dashboard\.widgets\[0\]\.component/)
    expect(() =>
      resolveOptions({
        dashboard: { widgets: [{ component: '/x#X', width: 'huge' as 'full' }] },
      }),
    ).toThrow(/width/)
    expect(() => resolveOptions({ dashboard: { widgets: {} as unknown as [] } })).toThrow(
      /must be an array/,
    )
  })
})

describe('resolveOptions — avatar', () => {
  it("resolves to null when omitted, so Payload's own admin.avatar decides", () => {
    expect(resolveOptions({}).resolved.avatar).toBeNull()
  })

  it('normalizes the string forms to tagged objects', () => {
    expect(resolveOptions({ avatar: 'initials' }).resolved.avatar).toEqual({ type: 'initials' })
    expect(resolveOptions({ avatar: 'gravatar' }).resolved.avatar).toEqual({ type: 'gravatar' })
  })

  it('normalizes the field form, trimming and defaulting size to null', () => {
    expect(resolveOptions({ avatar: { field: ' photo ' } }).resolved.avatar).toEqual({
      name: 'photo',
      size: null,
      type: 'field',
    })
    expect(
      resolveOptions({ avatar: { field: 'profile.photo', size: 'thumbnail' } }).resolved.avatar,
    ).toEqual({ name: 'profile.photo', size: 'thumbnail', type: 'field' })
  })

  it('rejects invalid avatar options with a clear error', () => {
    expect(() => resolveOptions({ avatar: 'photo' as 'gravatar' })).toThrow(
      /Invalid avatar: 'photo'/,
    )
    expect(() => resolveOptions({ avatar: { field: '  ' } })).toThrow(/avatar\.field/)
    expect(() => resolveOptions({ avatar: { field: 'photo', size: '' } })).toThrow(/avatar\.size/)
    expect(() => resolveOptions({ avatar: [] as unknown as 'gravatar' })).toThrow(/avatar must be/)
  })
})

describe('resolveOptions — logoLink', () => {
  it('resolves to null when omitted, so the logo links to the dashboard', () => {
    expect(resolveOptions({}).resolved.logoLink).toBeNull()
  })

  it('passes href and label through, trimmed', () => {
    expect(
      resolveOptions({ logoLink: { href: ' https://example.com ', label: ' Website ' } }).resolved
        .logoLink,
    ).toEqual({ href: 'https://example.com', label: 'Website' })
  })

  it('rejects a missing href or label with a clear error', () => {
    expect(() => resolveOptions({ logoLink: { href: ' ', label: 'Website' } })).toThrow(
      /logoLink\.href/,
    )
    expect(() => resolveOptions({ logoLink: { href: '/', label: '' } })).toThrow(/logoLink\.label/)
    expect(() =>
      resolveOptions({ logoLink: '/' as unknown as { href: string; label: string } }),
    ).toThrow(/logoLink must be/)
  })
})

describe('resolveOptions — customizer', () => {
  it('defaults to true, so the header customizer shows as before', () => {
    expect(resolveOptions({}).resolved.customizer).toBe(true)
  })

  it('passes false through to turn the customizer off', () => {
    expect(resolveOptions({ customizer: false }).resolved.customizer).toBe(false)
  })

  it('rejects a non-boolean with a clear error', () => {
    expect(() => resolveOptions({ customizer: 'no' as unknown as boolean })).toThrow(
      /customizer must be true or false/,
    )
  })
})

describe('resolveOptions — surface (neutral, darkMode, density, frame)', () => {
  it('defaults to zinc / deep / comfortable / inset', () => {
    expect(resolveOptions({}).resolved.surface).toEqual({
      dark: 'deep',
      density: 'comfortable',
      frame: 'inset',
      neutral: 'zinc',
    })
  })

  it('passes explicit choices through, and they beat the preset neutral', () => {
    const { resolved } = resolveOptions({
      darkMode: 'dim',
      density: 'compact',
      frame: 'flat',
      neutral: 'stone',
      preset: 'ocean', // neutral: 'slate'
    })
    expect(resolved.surface).toEqual({
      dark: 'dim',
      density: 'compact',
      frame: 'flat',
      neutral: 'stone',
    })
  })

  it('rejects unknown values by option name, listing the valid ones', () => {
    expect(() => resolveOptions({ neutral: 'blue' as 'zinc' })).toThrow(
      /Invalid neutral: 'blue'.*zinc, slate/,
    )
    expect(() => resolveOptions({ darkMode: 'black' as 'dim' })).toThrow(/Invalid darkMode/)
    expect(() => resolveOptions({ density: 'tight' as 'compact' })).toThrow(/Invalid density/)
    expect(() => resolveOptions({ frame: 'boxed' as 'flat' })).toThrow(/Invalid frame/)
  })
})

describe('resolveOptions — nav.dockedMinWidth', () => {
  it('resolves to null when omitted, so the drawer keeps covering up to 1440px', () => {
    expect(resolveOptions({}).resolved.nav.dockedMinWidth).toBeNull()
    expect(
      resolveOptions({ nav: { icons: { posts: 'newspaper' } } }).resolved.nav.dockedMinWidth,
    ).toBeNull()
  })

  it('passes a whole number from 1025 to 1440 through', () => {
    expect(resolveOptions({ nav: { dockedMinWidth: 1280 } }).resolved.nav.dockedMinWidth).toBe(1280)
    expect(resolveOptions({ nav: { dockedMinWidth: 1025 } }).resolved.nav.dockedMinWidth).toBe(1025)
    expect(resolveOptions({ nav: { dockedMinWidth: 1440 } }).resolved.nav.dockedMinWidth).toBe(1440)
  })

  it.each([1024, 1441, 0, 1280.5, Number.NaN, '1280' as unknown as number])(
    'rejects %s with the valid range in the message',
    (dockedMinWidth) => {
      expect(() => resolveOptions({ nav: { dockedMinWidth } })).toThrow(
        /nav\.dockedMinWidth must be a whole number of pixels from 1025 to 1440/,
      )
    },
  )
})

describe('resolveOptions — nav.collapsibleGroups', () => {
  it('is off when omitted, so groups stay always open', () => {
    expect(resolveOptions({}).resolved.nav.collapsibleGroups).toBe(false)
    expect(
      resolveOptions({ nav: { collapsibleGroups: false } }).resolved.nav.collapsibleGroups,
    ).toBe(false)
  })

  it('starts groups open for true and closed for collapsed', () => {
    expect(
      resolveOptions({ nav: { collapsibleGroups: true } }).resolved.nav.collapsibleGroups,
    ).toBe('open')
    expect(
      resolveOptions({ nav: { collapsibleGroups: 'collapsed' } }).resolved.nav.collapsibleGroups,
    ).toBe('collapsed')
  })

  // 'open' is only the resolved form; the option itself takes true.
  it.each(['open', 'closed', 1])('rejects the input %s', (collapsibleGroups) => {
    expect(() =>
      resolveOptions({ nav: { collapsibleGroups: collapsibleGroups as 'collapsed' } }),
    ).toThrow(/nav\.collapsibleGroups must be true, false or 'collapsed'/)
  })
})

describe('resolveOptions — blocks.icons', () => {
  it('resolves to an empty map when omitted', () => {
    expect(resolveOptions({}).resolved.blocks.icons).toEqual({})
  })

  it('passes the slug → icon name map through', () => {
    const icons = { 'call-to_action': 'megaphone', quote: 'quote' }
    expect(resolveOptions({ blocks: { icons } }).resolved.blocks.icons).toEqual(icons)
  })

  it('rejects a slug that would break out of the CSS class selector', () => {
    expect(() => resolveOptions({ blocks: { icons: { 'quote, body': 'quote' } } })).toThrow(
      /blocks\.icons: 'quote, body' isn't a block slug/,
    )
  })

  it('rejects a non-string icon name or a non-object map', () => {
    expect(() => resolveOptions({ blocks: { icons: { quote: 1 as unknown as string } } })).toThrow(
      /blocks\.icons\['quote'\] must be a string/,
    )
    expect(() =>
      resolveOptions({ blocks: { icons: ['quote'] as unknown as Record<string, string> } }),
    ).toThrow(/blocks\.icons must be an object/)
  })
})
