'use client'

import { Link, NavGroup } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import React from 'react'

const links = [
  { href: '/admin/account', label: 'My account' },
  { href: '/admin/collections/posts', label: 'All posts' },
]

export function ShortcutsGroup() {
  const pathname = usePathname()
  return (
    <NavGroup label="Shortcuts">
      {links.map((link) => (
        <Link
          className={`nav__link${pathname === link.href ? ' active' : ''}`}
          href={`${link.href}?slots=1`}
          key={link.href}
        >
          <span className="nav__link-label">{link.label}</span>
        </Link>
      ))}
    </NavGroup>
  )
}
