import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { describe, it, beforeAll, expect } from 'vitest'

let payload: Payload

describe('payload-theme plugin', () => {
  beforeAll(async () => {
    const payloadConfig = await config
    payload = await getPayload({ config: payloadConfig })
  })

  it('defaults to no dashboard widgets and registers no import-map dependencies', () => {
    const theme = payload.config.admin?.custom?.payloadTheme as {
      dashboard: { widgets: unknown[] }
    }
    expect(theme.dashboard.widgets).toEqual([])

    const dependencies = payload.config.admin?.dependencies ?? {}
    expect(
      Object.keys(dependencies).filter((key) => key.startsWith('payload-theme-widget')),
    ).toEqual([])
  })

  it('registers the server-side AvatarProvider so custom avatars can render', () => {
    const providers = (payload.config.admin?.components?.providers ?? []) as string[]
    expect(providers).toContain('payload-theme/rsc#AvatarProvider')
  })

  it('registers the server-side ThemeStyles so logged-out pages get the theme too', () => {
    const providers = (payload.config.admin?.components?.providers ?? []) as string[]
    expect(providers).toContain('payload-theme/rsc#ThemeStyles')
  })

  it('registers the boot script as a server provider ahead of the ThemeProvider', () => {
    const providers = (payload.config.admin?.components?.providers ?? []) as string[]
    const boot = providers.indexOf('payload-theme/rsc#BootScript')
    // a server component: rendered from the client ThemeProvider, React would
    // recreate the inline <script> client-side, where it never runs
    expect(boot).toBeGreaterThan(-1)
    expect(boot).toBeLessThan(providers.indexOf('payload-theme/client#ThemeProvider'))
  })

  it('carries the playground’s avatar option through to the client config', () => {
    const theme = payload.config.admin?.custom?.payloadTheme as {
      avatar: { name: string; size: null | string; type: string }
    }
    expect(theme.avatar).toEqual({ name: 'avatar', size: null, type: 'field' })
  })

  it('registers its translation namespace without displacing Payload’s own', async () => {
    const translations = payload.config.i18n.translations as Record<
      string,
      Record<string, Record<string, string>>
    >

    // the theme's namespace, in the languages it ships…
    expect(translations.en.payloadTheme.onThisPage).toBe('On this page')
    expect(translations.de.payloadTheme.onThisPage).toBe('Auf dieser Seite')
    // …and English rather than a raw key everywhere else
    expect(translations.ja.payloadTheme.onThisPage).toBe('On this page')

    // End to end through Payload's own resolver, in the CLIENT context — the
    // one that filters built-ins against `clientTranslationKeys`. Custom
    // namespaces have to survive that filtering, or every theme string in the
    // browser would render as a raw `payloadTheme:*` key.
    const { initI18n } = await import('@payloadcms/translations')
    const { de } = await import('@payloadcms/translations/languages/de')
    const i18n = await initI18n({
      config: payload.config.i18n,
      context: 'client',
      language: 'de',
    })
    expect(i18n.t('payloadTheme:onThisPage' as 'general:dashboard')).toBe('Auf dieser Seite')
    // ...and Payload's own German is still intact alongside it
    expect(i18n.t('general:dashboard')).toBe(de.translations.general.dashboard)
  })
})
