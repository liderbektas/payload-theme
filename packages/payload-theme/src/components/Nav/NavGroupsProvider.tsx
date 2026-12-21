import type { ServerProps } from 'payload'

import React from 'react'

import { NavGroupsSeed } from './GroupsContext.js'
import { readNavGroupPrefs } from './groups.js'

/**
 * Reads which sidebar groups the signed-in user folded (their `nav`
 * preference, as Payload's own nav does in `getNavPrefs`) and hands it to the
 * client Nav, so the first paint already shows them folded instead of
 * flashing open. Registered only with `nav.collapsibleGroups`.
 *
 * A provider rather than part of the Nav: providers get the server props on
 * every page, and the Nav stays a client component whatever the option.
 *
 * Cost: one indexed lookup per full page load. Payload's RootLayout reads the
 * same preference through `getNavPrefs`, but that is not exported and
 * providers get no `req` to share its per-request cache.
 */
export const NavGroupsProvider = async ({
  children,
  payload,
  user,
}: { children?: React.ReactNode } & ServerProps) => {
  let value: unknown = null
  if (payload && user?.collection) {
    try {
      const { docs } = await payload.find({
        collection: 'payload-preferences',
        depth: 0,
        limit: 1,
        pagination: false,
        where: {
          and: [
            { key: { equals: 'nav' } },
            { 'user.relationTo': { equals: user.collection } },
            { 'user.value': { equals: user.id } },
          ],
        },
      })
      value = docs[0]?.value
    } catch {
      // no stored choice is fine: groups start in their configured state
    }
  }
  return <NavGroupsSeed prefs={readNavGroupPrefs(value)}>{children}</NavGroupsSeed>
}
