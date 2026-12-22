import type { Config } from 'payload'

import { describe, expect, it } from 'vitest'

import type { ResolvedThemeConfig } from './options.js'

import { payloadTheme } from './index.js'

const injectedCss = async (options: Parameters<typeof payloadTheme>[0]) => {
  const config = await payloadTheme(options)({} as Config)
  return (config.admin?.custom?.payloadTheme as ResolvedThemeConfig).css
}

describe('payloadTheme — injected CSS', () => {
  it('has no docked-sidebar band by default', async () => {
    expect(await injectedCss({})).not.toContain('--nav-width')
  })

  it('adds the docked band when nav.dockedMinWidth is set', async () => {
    const css = await injectedCss({ nav: { dockedMinWidth: 1280 } })
    expect(css).toContain('@media (min-width: 1280px) and (max-width: 1440px)')
  })

  it('has no block icons by default', async () => {
    expect(await injectedCss({})).not.toContain('--pt-block-ico')
  })

  it('adds an icon per block slug from blocks.icons, skipping unknown names', async () => {
    const css = await injectedCss({
      blocks: { icons: { faq: 'circle-question-mark', gallery: 'not-a-lucide-icon' } },
    })
    expect(css).toContain('.blocks-field__block-pill.blocks-field__block-pill-faq {')
    expect(css).toMatch(/--pt-block-ico: url\("data:image\/svg\+xml,%3Csvg/)
    expect(css).not.toContain('blocks-field__block-pill-gallery')
  })

  it("keeps block icons out of the client's icon cache", async () => {
    const config = await payloadTheme({ blocks: { icons: { faq: 'circle-question-mark' } } })(
      {} as Config,
    )
    const theme = config.admin?.custom?.payloadTheme as ResolvedThemeConfig
    expect(theme.iconNodes).not.toHaveProperty('circle-question-mark')
  })
})

describe('payloadTheme — nav.collapsibleGroups', () => {
  const providers = async (options: Parameters<typeof payloadTheme>[0]) =>
    (await payloadTheme(options)({} as Config)).admin?.components?.providers ?? []

  it('registers the folded-groups reader only when the option is on', async () => {
    expect(await providers({})).not.toContain('payload-theme/rsc#NavGroupsProvider')
    expect(await providers({ nav: { collapsibleGroups: true } })).toContain(
      'payload-theme/rsc#NavGroupsProvider',
    )
  })
})

describe('payloadTheme — Nav', () => {
  it("mounts the server Nav, which renders Payload's nav slots", async () => {
    const config = await payloadTheme({})({} as Config)
    expect(config.admin?.components?.Nav).toBe('payload-theme/rsc#Nav')
  })
})
