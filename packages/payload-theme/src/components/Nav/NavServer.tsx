import type { DocumentSubViewTypes, PayloadComponent, ServerProps, ViewTypes } from 'payload'

import { RenderServerComponent } from '@payloadcms/ui/elements/RenderServerComponent'
import React from 'react'

import { Nav } from './index.js'

export type NavServerProps = {
  documentSubViewType?: DocumentSubViewTypes
  viewType?: ViewTypes
} & ServerProps

/**
 * The sidebar as Payload mounts it: a server component that renders the
 * project's own nav slots — `admin.components.beforeNav`, `beforeNavLinks`,
 * `afterNavLinks` and `afterNav` — exactly as Payload's DefaultNav does, and
 * hands them to the client Nav to place. Without this the theme's sidebar
 * silently dropped them (links to custom views, notices). Payload's
 * `logout.Button` and `settingsMenu` are not among them: the theme's user
 * menu has its own log out.
 */
export const NavServer: React.FC<NavServerProps> = ({
  documentSubViewType,
  i18n,
  locale,
  params,
  payload,
  permissions,
  searchParams,
  user,
  viewType,
}) => {
  const components = payload?.config?.admin?.components ?? {}

  // Same props Payload's DefaultNav gives each slot.
  const slot = (Component: PayloadComponent | PayloadComponent[] | undefined) =>
    Component
      ? RenderServerComponent({
          clientProps: { documentSubViewType, viewType },
          Component,
          importMap: payload.importMap,
          serverProps: { i18n, locale, params, payload, permissions, searchParams, user },
        })
      : null

  return (
    <Nav
      afterNav={slot(components.afterNav)}
      afterNavLinks={slot(components.afterNavLinks)}
      beforeNav={slot(components.beforeNav)}
      beforeNavLinks={slot(components.beforeNavLinks)}
    />
  )
}
