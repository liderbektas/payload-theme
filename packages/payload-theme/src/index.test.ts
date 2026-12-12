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
