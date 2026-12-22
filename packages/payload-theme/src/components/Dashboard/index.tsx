import type { DashboardViewServerProps } from '@payloadcms/next/views'
import type { CollectionSlug, GlobalSlug, StaticLabel } from 'payload'

import { getTranslation } from '@payloadcms/translations'
import { Gutter } from '@payloadcms/ui'
import { RenderServerComponent } from '@payloadcms/ui/elements/RenderServerComponent'
import NextLinkImport from 'next/link.js'
import { formatAdminURL } from 'payload/shared'
import React from 'react'

import type { ResolvedDashboardWidget, ResolvedThemeConfig } from '../../options.js'
import type { ThemeTFunction } from '../../translations/types.js'

import { themePlural, themeT } from '../../translations/types.js'
import { Icon, type IconName } from '../Icon/index.js'
import { resolveIconName } from '../navIcons.js'
import { CountUp } from './client.js'

// next/link is CommonJS without an `exports` map: under plain Node ESM the
// default import is the whole module object (same interop Payload's own Link uses)
const Link = (
  'default' in NextLinkImport ? NextLinkImport.default : NextLinkImport
) as typeof NextLinkImport.default

/**
 * Themed dashboard — replaces Payload's default dashboard view.
 *
 * A SERVER component: Payload passes custom dashboard views the full server
 * props (a live `payload` instance and the current `user`), so doc counts and
 * 30-day sparkline buckets come straight from the local API —
 * access-controlled, no client fetch, no loading flash. Only the animated
 * count-up is a client component. Icons come from the plugin's `nav.icons`
 * map via `admin.custom`. Custom widgets from the `dashboard.widgets` option
 * render below all built-in content.
 */

const SPARK_DAYS = 30
/** Cap per-collection createdAt scans; sparklines sample the most recent docs. */
const SPARK_DOC_LIMIT = 400

type CollectionCardData = {
  count: null | number
  /** The "documents" noun, inflected for `count` (Russian, Polish… have 3+ forms). */
  countNoun: string
  createHref: null | string
  /** 30-day creation trend vs the previous 30 days; null → no chip. */
  delta: null | { label: string; trend: 'down' | 'flat' | 'new' | 'up' }
  href: string
  iconName: string
  label: string
  slug: string
  /** Docs created per day over the last {@link SPARK_DAYS} days (oldest first). */
  spark: null | number[]
}

type GlobalCardData = {
  href: string
  iconName: string
  label: string
  slug: string
}

/** One cell of the responsive card grid. `span: 'full'` takes the whole row. */
type DashboardCell = {
  Component: React.ComponentType
  key: string
  span?: 'full'
}

// ---- built-in cells ---------------------------------------------------------

/** Tiny area sparkline. Pure server-rendered SVG — no client JS, recolors via
 * currentColor so it follows the accent token. */
const Sparkline: React.FC<{ id: string; points: number[] }> = ({ id, points }) => {
  const W = 100
  const H = 28
  const max = Math.max(...points, 1)
  const step = W / Math.max(points.length - 1, 1)
  const coords = points.map((value, i) => ({
    x: i * step,
    y: H - 2 - (value / max) * (H - 6),
  }))
  const line = coords
    .map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(' ')
  const area = `${line} L${W} ${H} L0 ${H} Z`
  const gradientId = `pt-spark-${id}`

  return (
    <svg
      aria-hidden="true"
      className="pt-dash__spark"
      preserveAspectRatio="none"
      viewBox={`0 0 ${W} ${H}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} stroke="none" />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

const CollectionCard: React.FC<{ card: CollectionCardData; t: ThemeTFunction }> = ({ card, t }) => {
  const { count, countNoun, createHref, delta, href, iconName, label, slug, spark } = card

  return (
    <article className="pt-dash__card">
      <div className="pt-dash__card-head">
        <span className="pt-dash__card-label">{label}</span>
        <span aria-hidden="true" className="pt-dash__card-icon">
          <Icon aria-hidden="true" name={iconName as IconName} strokeWidth={1.9} />
        </span>
      </div>
      <div className="pt-dash__card-body">
        <span className="pt-dash__card-count-row">
          <span className="pt-dash__card-count">
            {count === null ? '—' : <CountUp value={count} />}
          </span>
          {delta ? (
            <span
              className="pt-dash__card-delta"
              data-trend={delta.trend}
              title={
                delta.trend === 'new'
                  ? t('payloadTheme:trendAllNewTitle')
                  : t('payloadTheme:trendTitle')
              }
            >
              {delta.trend === 'up' ? (
                <Icon aria-hidden="true" name="trending-up" strokeWidth={2} />
              ) : null}
              {delta.trend === 'down' ? (
                <Icon aria-hidden="true" name="trending-down" strokeWidth={2} />
              ) : null}
              {delta.label}
            </span>
          ) : null}
        </span>
        <span className="pt-dash__card-caption">
          {countNoun}
          {spark ? ` · ${t('payloadTheme:lastThirtyDays')}` : ''}
        </span>
      </div>
      {spark ? <Sparkline id={slug} points={spark} /> : null}
      {/* Stretched link makes the whole card clickable without nesting the '+'. */}
      <Link aria-label={label} className="pt-dash__card-link" href={href} prefetch={false} />
      {createHref ? (
        <Link
          aria-label={t('general:createNewLabel', { label })}
          className="pt-dash__card-create"
          href={createHref}
          prefetch={false}
        >
          <Icon aria-hidden="true" name="plus" strokeWidth={2} />
        </Link>
      ) : null}
    </article>
  )
}

const GlobalCard: React.FC<{ card: GlobalCardData; t: ThemeTFunction }> = ({ card, t }) => {
  const { href, iconName, label } = card

  return (
    <article className="pt-dash__card pt-dash__card--global">
      <div className="pt-dash__card-head">
        <span className="pt-dash__card-label">{t('payloadTheme:global')}</span>
        <span aria-hidden="true" className="pt-dash__card-icon">
          <Icon aria-hidden="true" name={iconName as IconName} strokeWidth={1.9} />
        </span>
      </div>
      <div className="pt-dash__card-body">
        <span className="pt-dash__card-title">{label}</span>
        <span className="pt-dash__card-caption">{t('payloadTheme:manageConfiguration')}</span>
      </div>
      <Link aria-label={label} className="pt-dash__card-link" href={href} prefetch={false} />
    </article>
  )
}

// ---- data helpers ----------------------------------------------------------

/** Midnight (server time) SPARK_DAYS-1 days ago — the left edge of the sparkline. */
function sparkWindowStart(): Date {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - (SPARK_DAYS - 1))
  return start
}

/** Turn current/previous 30-day creation counts into a trend chip, or null.
 * No baseline (empty previous window) is the common case — most real projects
 * are younger than 60 days, or import all their content at once — so it gets a
 * neutral "New" chip instead of a meaningless percentage. Only a collection
 * with no activity in either window stays chip-less. */
function computeDelta(
  current: number,
  previous: number,
  t: ThemeTFunction,
): CollectionCardData['delta'] {
  if (previous === 0)
    return current > 0 ? { label: t('payloadTheme:trendNew'), trend: 'new' } : null
  const pct = Math.round(((current - previous) / previous) * 100)
  if (pct === 0) return { label: '±0%', trend: 'flat' }
  return pct > 0 ? { label: `+${pct}%`, trend: 'up' } : { label: `${pct}%`, trend: 'down' }
}

/** Bucket createdAt timestamps into one count per day, oldest day first. */
function bucketByDay(timestamps: string[], since: Date): number[] {
  const buckets = new Array<number>(SPARK_DAYS).fill(0)
  const dayMs = 24 * 60 * 60 * 1000
  for (const iso of timestamps) {
    const t = new Date(iso).getTime()
    if (Number.isNaN(t)) continue
    const index = Math.floor((t - since.getTime()) / dayMs)
    if (index >= 0 && index < SPARK_DAYS) buckets[index] += 1
  }
  return buckets
}

// ---- view ------------------------------------------------------------------

export async function Dashboard(props: DashboardViewServerProps) {
  const {
    initPageResult: {
      locale,
      permissions,
      req: { i18n, payload, user },
      visibleEntities,
    },
    params,
    searchParams,
  } = props

  const {
    config: {
      admin,
      collections,
      globals,
      routes: { admin: adminRoute },
    },
  } = payload

  const theme = admin?.custom?.payloadTheme as ResolvedThemeConfig | undefined
  const t = themeT(i18n)
  const since = sparkWindowStart()

  // ---- collection cards (same visibility + read filtering as the Nav) ------
  const collectionCards: CollectionCardData[] = []

  for (const collection of collections) {
    const slug = collection.slug as CollectionSlug
    if (!visibleEntities.collections.includes(slug) || !permissions?.collections?.[slug]?.read)
      continue

    const label = getTranslation(collection.labels?.plural as StaticLabel, i18n)
    const iconName = resolveIconName(theme, slug)
    const href = formatAdminURL({ adminRoute, path: `/collections/${slug}` })

    let count: null | number = null
    try {
      const result = await payload.count({ collection: slug, overrideAccess: false, user })
      count = result.totalDocs
    } catch {
      // keep the em-dash placeholder — a failed count must never break the page
    }

    // ---- 30-day trend chip (only for timestamped collections) ----------------
    // Two cheap counts: docs created in the sparkline window vs the 30 days
    // before it. `payload.count` is exact (the sparkline scan is capped).
    let delta: CollectionCardData['delta'] = null
    if (collection.timestamps !== false) {
      try {
        const prevSince = new Date(since)
        prevSince.setDate(prevSince.getDate() - SPARK_DAYS)
        const [currentWindow, previousWindow] = await Promise.all([
          payload.count({
            collection: slug,
            overrideAccess: false,
            user,
            where: { createdAt: { greater_than_equal: since.toISOString() } },
          }),
          payload.count({
            collection: slug,
            overrideAccess: false,
            user,
            where: {
              and: [
                { createdAt: { greater_than_equal: prevSince.toISOString() } },
                { createdAt: { less_than: since.toISOString() } },
              ],
            },
          }),
        ])
        delta = computeDelta(currentWindow.totalDocs, previousWindow.totalDocs, t)
      } catch {
        // no chip is fine — the card still renders
      }
    }

    // ---- sparkline (only for timestamped collections) -----------------------
    let spark: null | number[] = null
    if (collection.timestamps !== false) {
      try {
        const created = await payload.find({
          collection: slug,
          depth: 0,
          limit: SPARK_DOC_LIMIT,
          overrideAccess: false,
          select: { createdAt: true },
          sort: '-createdAt',
          user,
          where: { createdAt: { greater_than_equal: since.toISOString() } },
        })
        const buckets = bucketByDay(
          created.docs.map((doc) => String((doc as { createdAt?: unknown }).createdAt ?? '')),
          since,
        )
        if (buckets.some((value) => value > 0)) spark = buckets
      } catch {
        // no sparkline is fine — the card still renders
      }
    }

    collectionCards.push({
      count,
      countNoun: themePlural(i18n, 'documentCount', count ?? 0),
      createHref: permissions?.collections?.[slug]?.create
        ? formatAdminURL({ adminRoute, path: `/collections/${slug}/create` })
        : null,
      delta,
      href,
      iconName,
      label,
      slug,
      spark,
    })
  }

  // ---- global cards ---------------------------------------------------------
  const globalCards: GlobalCardData[] = []

  for (const global of globals) {
    const slug = global.slug as GlobalSlug
    if (!visibleEntities.globals.includes(slug) || !permissions?.globals?.[slug]?.read) continue

    globalCards.push({
      href: formatAdminURL({ adminRoute, path: `/globals/${slug}` }),
      iconName: resolveIconName(theme, slug),
      label: getTranslation(global.label as StaticLabel, i18n),
      slug,
    })
  }

  // ---- built-in cells ---------------------------------------------------------
  const cells: DashboardCell[] = [
    ...collectionCards.map((card) => ({
      Component: () => <CollectionCard card={card} t={t} />,
      key: `collection-${card.slug}`,
    })),
    ...globalCards.map((card) => ({
      Component: () => <GlobalCard card={card} t={t} />,
      key: `global-${card.slug}`,
    })),
  ]

  // ---- custom widgets (plugin option `dashboard.widgets`) -------------------
  // Rendered below everything built-in, resolved through the import map like
  // any Payload custom component. No widgets configured → nothing renders.
  const customWidgets: ResolvedDashboardWidget[] = theme?.dashboard?.widgets ?? []

  // Payload's own `admin.components.beforeDashboard` / `afterDashboard`,
  // rendered with the props its default dashboard gives them, above and below
  // everything else (custom widgets included).
  const { afterDashboard, beforeDashboard } = admin?.components ?? {}
  const slot = (Component: typeof beforeDashboard, place: 'after' | 'before') =>
    Component ? (
      <div className={`pt-dash__slot pt-dash__slot--${place}`}>
        {RenderServerComponent({
          Component,
          importMap: payload.importMap,
          serverProps: { i18n, locale, params, payload, permissions, searchParams, user },
        })}
      </div>
    ) : null

  // Keep Payload's `gutter dashboard` classes so the layout rules in the
  // stylesheet target this view exactly like the default dashboard.
  return (
    <Gutter className="dashboard pt-dash">
      {slot(beforeDashboard, 'before')}
      <div className="pt-dash__grid">
        {cells.map(({ Component, key, span }) => (
          <div
            className={['pt-dash__cell', span === 'full' && 'pt-dash__cell--full']
              .filter(Boolean)
              .join(' ')}
            key={key}
          >
            <Component />
          </div>
        ))}
      </div>
      {customWidgets.length > 0 ? (
        <div className="pt-dash__widgets">
          {customWidgets.map((widget, index) => (
            <div
              className={`pt-dash__widget pt-dash__widget--${widget.width}`}
              key={`pt-widget-${index}`}
            >
              {RenderServerComponent({
                Component: widget.component,
                importMap: payload.importMap,
                serverProps: { i18n, locale, payload, user },
              })}
            </div>
          ))}
        </div>
      ) : null}
      {slot(afterDashboard, 'after')}
    </Gutter>
  )
}

export default Dashboard
