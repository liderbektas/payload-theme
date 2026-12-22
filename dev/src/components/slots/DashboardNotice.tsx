import type { ServerProps } from 'payload'

import React from 'react'

/**
 * `admin.components.beforeDashboard`: a notice above the dashboard. Shown
 * only with `?slots=1`, so the screenshot suite keeps the default dashboard.
 */
export function DashboardNotice({ searchParams }: ServerProps) {
  if (!searchParams?.slots) return null
  return <div className="slots-notice">2 drafts are waiting for review</div>
}
