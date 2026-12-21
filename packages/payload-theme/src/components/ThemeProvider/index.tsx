'use client'

import { useConfig } from '@payloadcms/ui'
import React from 'react'

import type { ResolvedThemeConfig } from '../../options.js'

import { seedIcons } from '../Icon/index.js'

/**
 * Seeds the icon cache from `admin.custom.payloadTheme`. Registered in
 * `admin.components.providers`, it sits inside Payload's ConfigProvider. The
 * `--pt-*` tokens come from the server-side `ThemeStyles` instead: on
 * unauthenticated pages the client config has no `admin.custom`.
 */
export const ThemeProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { config } = useConfig()
  const theme = config.admin?.custom?.payloadTheme as ResolvedThemeConfig | undefined

  // before any child renders: every Icon below draws from a warm cache
  seedIcons(theme?.iconNodes)

  return <React.Fragment>{children}</React.Fragment>
}

export default ThemeProvider
