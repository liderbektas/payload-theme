'use client'

import React from 'react'

import type { NavGroupPrefs } from './groups.js'

/** The user's folded groups as read on the server, for the sidebar's first paint. */
const NavGroupsContext = React.createContext<NavGroupPrefs | null>(null)

export const NavGroupsSeed: React.FC<{ children?: React.ReactNode; prefs: NavGroupPrefs }> = ({
  children,
  prefs,
}) => <NavGroupsContext.Provider value={prefs}>{children}</NavGroupsContext.Provider>

export const useNavGroupsSeed = (): NavGroupPrefs | null => React.useContext(NavGroupsContext)
