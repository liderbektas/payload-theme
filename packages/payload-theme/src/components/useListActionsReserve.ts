'use client'

import React from 'react'

/** Air between the search bar and the docked list actions. */
const GAP = 16

const ACTIONS = '.collection-list .list-header__title-actions'

/**
 * On desktop the stylesheet docks the list header's actions (Create New,
 * Bulk Upload, …) onto the search bar's row and narrows the search bar by
 * `--pt-list-actions-reserve` (`styles/layout/list-header.css`). Its fixed
 * fallback fits the English labels; translated labels, another typeface or
 * an extra action are wider and overlapped the search bar. This measures the
 * docked actions and sets the reserve on the list to their width plus a gap.
 *
 * The actions only exist on list views and are replaced on navigation, so a
 * MutationObserver keeps the ResizeObserver on the current element. Widths
 * change with font loading, the language and the viewport (below 1025px the
 * actions aren't docked and the variable is unused), and the observer
 * catches each.
 */
export const useListActionsReserve = (): void => {
  React.useEffect(() => {
    const resize = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const list = entry.target.closest<HTMLElement>('.collection-list')
        if (!list) continue
        const width = entry.borderBoxSize[0]?.inlineSize ?? 0
        if (width > 0) {
          list.style.setProperty('--pt-list-actions-reserve', `${Math.ceil(width) + GAP}px`)
        } else {
          list.style.removeProperty('--pt-list-actions-reserve')
        }
      }
    })

    let observed: Element | null = null
    const track = () => {
      const actions = document.querySelector(ACTIONS)
      if (actions === observed) return
      if (observed) resize.unobserve(observed)
      observed = actions
      if (actions) resize.observe(actions)
    }

    const mutations = new MutationObserver(track)
    mutations.observe(document.body, { childList: true, subtree: true })
    track()
    return () => {
      mutations.disconnect()
      resize.disconnect()
    }
  }, [])
}
