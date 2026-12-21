import type { ServerProps } from 'payload'

import React from 'react'

import type { ResolvedThemeConfig } from '../../options.js'

/**
 * Injects the computed accent scale (`--pt-*` custom properties) that the
 * static stylesheet reads, and the `font` option's stylesheet, on every admin
 * page.
 *
 * A SERVER component on purpose: Payload strips `admin.custom` from the client
 * config on unauthenticated pages (`createUnauthenticatedClientConfig`), so a
 * client component can't read the theme on the login, forgot password, reset
 * password and create-first-user pages. Registered in
 * `admin.components.providers`, where Payload hands providers the `payload`
 * instance, it reads the precomputed CSS string off the live config instead.
 *
 * Rendered with and without a user alike, so its output doesn't change when
 * someone logs in or out without a full page load.
 */
export const ThemeStyles: React.FC<{ children?: React.ReactNode } & ServerProps> = ({
  children,
  payload,
}) => {
  const theme = payload?.config?.admin?.custom?.payloadTheme as ResolvedThemeConfig | undefined

  return (
    <React.Fragment>
      {theme?.css ? (
        <style data-payload-theme="accent" dangerouslySetInnerHTML={{ __html: theme.css }} />
      ) : null}
      {theme?.fontURL ? (
        <link data-payload-theme="font" href={theme.fontURL} rel="stylesheet" />
      ) : null}
      {children}
    </React.Fragment>
  )
}

export default ThemeStyles
