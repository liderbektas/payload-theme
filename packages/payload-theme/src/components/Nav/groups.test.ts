import { describe, expect, it } from 'vitest'

import { isCurrentHref, isNavGroupOpen, navGroupPreference, readNavGroupPrefs } from './groups.js'

describe('readNavGroupPrefs', () => {
  it("reads Payload's own nav preference shape", () => {
    expect(
      readNavGroupPrefs({ groups: { Posts: { open: false }, Shop: { open: true } }, open: true }),
    ).toEqual({ Posts: { open: false }, Shop: { open: true } })
  })

  it('drops anything malformed', () => {
    expect(readNavGroupPrefs(null)).toEqual({})
    expect(readNavGroupPrefs({ open: true })).toEqual({})
    expect(readNavGroupPrefs({ groups: [] })).toEqual({})
    expect(readNavGroupPrefs({ groups: { A: { open: 'no' }, B: null, C: {} } })).toEqual({})
  })
})

describe('navGroupPreference', () => {
  it("saves in the shape Payload's NavGroup writes, so the stock nav reads it", () => {
    const saved = navGroupPreference('Shop', false)
    expect(saved).toEqual({ groups: { Shop: { open: false } } })
    expect(readNavGroupPrefs(saved)).toEqual({ Shop: { open: false } })
  })
})

describe('isCurrentHref', () => {
  it('matches the route and its sub-routes', () => {
    expect(isCurrentHref('/admin/collections/posts', '/admin/collections/posts')).toBe(true)
    expect(isCurrentHref('/admin/collections/posts', '/admin/collections/posts/12')).toBe(true)
  })

  it('does not match a route that only shares its start', () => {
    expect(isCurrentHref('/admin/collections/posts', '/admin/collections/posts-archive')).toBe(
      false,
    )
  })
})

describe('isNavGroupOpen', () => {
  const base = { choices: {}, holdsCurrentPage: false, label: 'Shop', seed: null }

  it('starts in the configured state without a stored choice', () => {
    expect(isNavGroupOpen({ ...base, start: 'open' })).toBe(true)
    expect(isNavGroupOpen({ ...base, start: 'collapsed' })).toBe(false)
  })

  it("follows the user's stored choice over the start state", () => {
    expect(isNavGroupOpen({ ...base, seed: { Shop: { open: true } }, start: 'collapsed' })).toBe(
      true,
    )
    expect(isNavGroupOpen({ ...base, seed: { Shop: { open: false } }, start: 'open' })).toBe(false)
  })

  it("prefers this tab's latest click over the stored choice read at load", () => {
    expect(
      isNavGroupOpen({
        ...base,
        choices: { Shop: { open: true } },
        seed: { Shop: { open: false } },
        start: 'collapsed',
      }),
    ).toBe(true)
  })

  it('always opens the group holding the current page', () => {
    expect(
      isNavGroupOpen({
        ...base,
        choices: { Shop: { open: false } },
        holdsCurrentPage: true,
        start: 'collapsed',
      }),
    ).toBe(true)
  })
})
