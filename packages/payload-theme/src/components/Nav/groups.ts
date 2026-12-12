/**
 * Folding sidebar groups (`nav.collapsibleGroups`): what is stored and how a
 * group decides whether it starts open. Kept free of React so it is unit
 * tested on its own.
 *
 * The state lives where Payload's own nav keeps it — the user's `nav`
 * preference, `{ groups: { [label]: { open } } }`, keyed by the group's
 * translated label — so a group folded in the stock panel stays folded in
 * the themed one, and the other way round. Like Payload's, a choice is tied
 * to the label in the user's language: switching language starts afresh.
 */

export type NavGroupPrefs = Record<string, { open?: boolean }>

/** The `groups` part of a stored `nav` preference, with anything malformed dropped. */
export const readNavGroupPrefs = (value: unknown): NavGroupPrefs => {
  const groups =
    value && typeof value === 'object' ? (value as { groups?: unknown }).groups : undefined
  if (!groups || typeof groups !== 'object' || Array.isArray(groups)) return {}
  const prefs: NavGroupPrefs = {}
  for (const [label, entry] of Object.entries(groups)) {
    const open = entry && typeof entry === 'object' ? (entry as { open?: unknown }).open : undefined
    if (typeof open === 'boolean') prefs[label] = { open }
  }
  return prefs
}

/** What a click saves, merged into the user's `nav` preference as Payload's NavGroup does. */
export const navGroupPreference = (label: string, open: boolean) => ({
  groups: { [label]: { open } },
})

/**
 * Payload's active check: a link's own route or any sub-route of it (a
 * document edit view), but not a route that only starts with the same
 * letters (`/posts` is not current on `/posts-archive`).
 */
export const isCurrentHref = (href: string, pathname: string): boolean =>
  pathname.startsWith(href) && ['/', undefined].includes(pathname[href.length])

/**
 * Whether a group shows its links when the sidebar mounts. The group holding
 * the current page always does, so the active link is never hidden; then a
 * choice made in this tab, then the stored preference read on the server,
 * and without either the configured start state.
 */
export const isNavGroupOpen = ({
  choices,
  holdsCurrentPage,
  label,
  seed,
  start,
}: {
  choices: NavGroupPrefs
  holdsCurrentPage: boolean
  label: string
  seed: NavGroupPrefs | null
  start: 'collapsed' | 'open'
}): boolean => holdsCurrentPage || (choices[label]?.open ?? seed?.[label]?.open ?? start === 'open')
