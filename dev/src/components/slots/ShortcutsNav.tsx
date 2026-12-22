import type { ServerProps } from 'payload'

import React from 'react'

import { ShortcutsGroup } from './ShortcutsGroup'

/**
 * `admin.components.afterNavLinks`: links of the project's own, built from
 * Payload's NavGroup and `nav__link` exactly as for the stock nav. Shown only
 * with `?slots=1`, so the screenshot suite keeps the default sidebar.
 */
export function ShortcutsNav({ searchParams }: ServerProps) {
  if (!searchParams?.slots) return null
  return <ShortcutsGroup />
}
