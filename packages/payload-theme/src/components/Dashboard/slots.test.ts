import { describe, expect, it, vi } from 'vitest'

// Stand-ins for Payload's UI (its stylesheets don't load in Node) and its
// import-map renderer, which names what it was asked to render.
vi.mock('@payloadcms/ui', () => ({
  Gutter: ({ children }: { children: unknown }) => children,
}))
vi.mock('@payloadcms/ui/elements/RenderServerComponent', () => ({
  RenderServerComponent: ({
    Component,
    serverProps,
  }: {
    Component: string
    serverProps: Record<string, unknown>
  }) => ({ rendered: Component, serverProps }),
}))
vi.mock('./client.js', () => ({ CountUp: () => null }))
vi.mock('../Icon/index.js', () => ({ Icon: () => null }))

const { Dashboard } = await import('./index.js')

type Element = { props: { children?: unknown; className?: string } }

const dashboard = async (components: Record<string, string>) => {
  const props = {
    initPageResult: {
      locale: undefined,
      permissions: {},
      req: {
        i18n: { language: 'en', t: (key: string) => key },
        payload: {
          config: {
            admin: { components },
            collections: [],
            globals: [],
            routes: { admin: '/admin' },
          },
          importMap: {},
        },
        user: { id: 1 },
      },
      visibleEntities: { collections: [], globals: [] },
    },
    params: { segments: [] },
    searchParams: {},
  } as unknown as Parameters<typeof Dashboard>[0]
  // The Gutter's children: [beforeDashboard, grid, widgets, afterDashboard]
  const gutter = (await Dashboard(props)) as unknown as Element
  return gutter.props.children as (Element | null)[]
}

describe('Dashboard — Payload slots', () => {
  it('renders beforeDashboard above everything and afterDashboard below', async () => {
    const children = await dashboard({
      afterDashboard: '/After#After',
      beforeDashboard: '/Paused#Paused',
    })
    const first = children[0]!
    const last = children.at(-1)!
    expect(first.props.className).toBe('pt-dash__slot pt-dash__slot--before')
    expect(first.props.children).toMatchObject({
      rendered: '/Paused#Paused',
      serverProps: { params: { segments: [] }, searchParams: {}, user: { id: 1 } },
    })
    expect(last.props.className).toBe('pt-dash__slot pt-dash__slot--after')
    expect(last.props.children).toMatchObject({ rendered: '/After#After' })
  })

  it('renders nothing extra without them', async () => {
    const children = await dashboard({})
    expect(children[0]).toBeNull()
    expect(children.at(-1)).toBeNull()
  })
})
