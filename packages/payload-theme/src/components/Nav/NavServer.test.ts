import type { Payload } from 'payload'

import { describe, expect, it, vi } from 'vitest'

// Stands in for Payload's import-map renderer: names what it was asked to render.
vi.mock('@payloadcms/ui/elements/RenderServerComponent', () => ({
  RenderServerComponent: ({
    clientProps,
    Component,
    serverProps,
  }: {
    clientProps: Record<string, unknown>
    Component: string | string[]
    serverProps: Record<string, unknown>
  }) => ({ clientProps, rendered: Component, serverProps }),
}))

// The client Nav itself pulls in Payload's UI and its stylesheets; only the
// slots it is handed matter here.
vi.mock('./index.js', () => ({ Nav: () => null }))

const { NavServer } = await import('./NavServer.js')

const request = {
  i18n: { language: 'en' },
  locale: { code: 'en' },
  params: { segments: ['account'] },
  permissions: { canAccessAdmin: true },
  searchParams: { page: '2' },
  user: { id: 1 },
}

const props = (components: Record<string, string | string[]>) =>
  ({
    ...request,
    documentSubViewType: 'default',
    payload: { config: { admin: { components } }, importMap: {} } as unknown as Payload,
    viewType: 'list',
  }) as unknown as Parameters<typeof NavServer>[0]

const slotsOf = (components: Record<string, string | string[]>) =>
  (NavServer(props(components)) as React.ReactElement<Record<string, unknown>>).props

describe('NavServer', () => {
  it("hands each of Payload's nav slots to the client Nav", () => {
    const slots = slotsOf({
      afterNav: '/AfterNav#AfterNav',
      afterNavLinks: '/Tools#Tools',
      beforeNav: '/BeforeNav#BeforeNav',
      beforeNavLinks: '/Pinned#Pinned',
    })
    expect(slots.afterNav).toMatchObject({ rendered: '/AfterNav#AfterNav' })
    expect(slots.afterNavLinks).toMatchObject({
      clientProps: { viewType: 'list' },
      rendered: '/Tools#Tools',
    })
    expect(slots.beforeNav).toMatchObject({ rendered: '/BeforeNav#BeforeNav' })
    expect(slots.beforeNavLinks).toMatchObject({ rendered: '/Pinned#Pinned' })
  })

  it("gives a slot the props Payload's own nav gives it", () => {
    const { afterNavLinks } = slotsOf({ afterNavLinks: ['/Tools#Tools', '/More#More'] })
    expect(afterNavLinks).toMatchObject({
      clientProps: { documentSubViewType: 'default', viewType: 'list' },
      rendered: ['/Tools#Tools', '/More#More'],
      serverProps: request,
    })
  })

  it('renders nothing for a slot the project leaves empty', () => {
    const slots = slotsOf({ afterNavLinks: '/Tools#Tools' })
    expect(slots.beforeNav).toBeNull()
    expect(slots.beforeNavLinks).toBeNull()
    expect(slots.afterNav).toBeNull()
  })
})
