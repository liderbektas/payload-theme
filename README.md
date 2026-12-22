<div align="center">

# payload-theme

**Make your Payload admin panel look custom-built — in 2 lines.**

One accent color in, a complete shadcn-style redesign out: dashboard with sparklines and 30-day trends, ⌘K command palette with recents, grouped icon sidebar, split-screen login, sticky document outlines, and a live theme customizer with one-click presets, five typefaces and a copy-paste config generator — light *and* dark, in nine languages.

[![CI](https://github.com/liderbektas/payload-theme/actions/workflows/ci.yml/badge.svg)](https://github.com/liderbektas/payload-theme/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/payload-theme?color=0d9488)](https://www.npmjs.com/package/payload-theme)
[![npm downloads](https://img.shields.io/npm/dm/payload-theme?color=0d9488)](https://www.npmjs.com/package/payload-theme)
[![Payload 3](https://img.shields.io/badge/Payload-3.x-000000)](https://payloadcms.com)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/liderbektas/payload-theme/blob/main/LICENSE)

[**Quickstart**](#installation) · [**Tour**](#the-tour) · [**Try the demo**](#-try-it-in-60-seconds) · [**Options**](#options)

<br/>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/dashboard-nav-dark.png">
  <img alt="payload-theme dashboard" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/dashboard-nav.png" width="100%">
</picture>

<sub>The same panel, one plugin later. Every pixel above ships in this package.</sub>

</div>

---

## Why

Payload is the best headless CMS in the Node ecosystem — and its admin panel looks like a database UI. Clients notice. Editors notice. **payload-theme** turns the stock panel into something people screenshot, without forking a single component:

<img alt="The same Payload dashboard before and after payload-theme" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/before-after.png" width="100%">

<sub>Same panel, same data — the only difference is one plugin.</sub>


- 🎨 **One accent color drives everything** — an 11-step OKLCH scale recolors buttons, focus rings, nav, sparklines, the login glow. Automatic WCAG contrast included.
- 🧱 **No forked components, no config surgery** — a plugin entry and a CSS import. Remove both lines and you're back to stock.
- 🌗 **Dark mode designed, not inverted** — every surface sits on a zinc ladder; dark gets its own remapped scale.
- ⚡ **Zero runtime cost** — color math runs once at startup and lands as CSS custom properties. SSR-safe, no FOUC.
- 📱 **A real phone experience** — a sliding drawer over a blurred scrim, wrapping bulk actions, aligned cards. Editors approve from the couch.
- 🌍 **Not half-English** — every string the theme adds is translated in nine languages and follows the panel language your editors picked.

## Installation

```bash
pnpm add payload-theme
# or: npm i payload-theme / yarn add payload-theme
```

**Line 1** — add the plugin to `payload.config.ts`:

```ts
import { payloadTheme } from 'payload-theme'

export default buildConfig({
  plugins: [
    payloadTheme({ accent: '#0d9488' }),
  ],
})
```

**Line 2** — import the stylesheet in `src/app/(payload)/custom.scss` (every `create-payload-app` project already has this file):

```scss
@import 'payload-theme/styles.css';
```

Then regenerate the import map and restart:

```bash
npx payload generate:importmap
```

Open the admin panel. That's the whole migration. 🎉

---

## The tour

### A login screen people screenshot

A split card: a permanently-dark brand panel whose glow is painted from **your accent**, your logo, your copy (`login.heading` / `login.tagline`) — and the form beside it.

<img alt="Login" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/login.png" width="100%">

### A dashboard that's actually a dashboard

The default dashboard becomes a widget grid: one stat card per collection with an animated count, a **30-day creation sparkline** and a **trend chip** (`+12%`, `-8%` — this month's created docs vs the month before), cards for your globals, and — if you want — **your own React widgets** below it ([docs](#dashboard-widgets)). Server-rendered through Payload's local API: access control applies, no loading flash.

<img alt="Dashboard" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/dashboard.png" width="100%">

### A sidebar that reads like a product

Your logo on top, a ⌘K search pill, **grouped collections with lucide icons** (`admin.group` + `nav.icons`), an accent pill on the active item, and a shadcn-style **user block pinned to the bottom** — avatar, name, email, and a popup with Account, the content-locale switcher and Log out. Each locale gets a flag and its code (`🇧🇷 Português (Brasil) (pt-BR)`) so it never reads as the panel language, which is a separate setting on the account page. When collections overflow, only the menu scrolls; logo, search and the user block stay put. On desktop, a **panel toggle at the header's left** collapses the whole sidebar with a smooth grid animation — full-width content one click away.

### ⌘K command palette

Press `⌘K` / `Ctrl+K` anywhere: your **five most recent documents** wait at the top, jump to any collection or global, **search documents across collections as you type**, **create a new document in any collection**, switch light/dark, or log out. Ships inside the theme — zero extra dependencies. And press `?` anywhere for the keyboard-shortcuts cheatsheet.

<img alt="Command palette" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/command-palette.png" width="100%">

### A live theme customizer in the header

The palette button opens a panel where anyone can restyle the panel at runtime — no rebuild, no deploy:

- **Presets** — six one-click full themes (Zinc, Ocean, Forest, Sunset, Berry, Swiss), each a coherent accent + radius + typeface + neutral identity. The same six are config values, so a look you like here is `preset: 'ocean'` in your `payload.config.ts` — and **Copy config** writes exactly that one line when the panel matches a preset
- **Accent** — 10 curated swatches + a free hex field, recoloring the entire panel live through the same OKLCH engine
- **Radius** — the whole `'none' → 'full'` scale
- **Font** — Inter, Geist, Helvetica or the system stack, each button previewing its own face
- **Neutral** — the gray family behind every surface: Zinc, Slate (cool), Gray, Neutral (pure) or Stone (warm)
- **Density** — comfortable or compact: tighter inputs, buttons, table rows and form grid for data-heavy panels
- **Frame** — inset (content floats in a rounded card) or flat (edge to edge, one hairline against the sidebar)
- **Color mode** — light/dark, stored in the same preference Payload's Account page uses
- **Dark mode depth** — deep (near-black) or dim (every surface a rung lighter, softer at night)
- **Content layout** — centered (~1280px) or full width

Everything persists in the browser; **Reset** returns to your config — and **Copy config** turns whatever is on screen into a ready-to-paste `payloadTheme({ ... })` snippet, so the customizer doubles as your config generator.

Settled on a look and don't want every user restyling the panel? Bake it into your config and set `customizer: false` to remove the button.

<img alt="Theme customizer" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/customizer.png" width="100%">

### It speaks your panel's language

If your panel isn't in English, the theme isn't either. Every string it adds — the sidebar's search pill, the palette and its groups, the dashboard captions and trend tooltips, "On this page", the customizer's own labels, the login copy — ships translated in **English, German, French, Spanish, Italian, Dutch, Portuguese, Russian and Turkish**, and follows whatever language the user picked on their Account page.

Nothing to configure: the plugin merges a `payloadTheme:*` namespace into `config.i18n.translations` for every language Payload accepts. A language without a translation yet falls back to English rather than leaking raw keys, and anything you declare under that namespace yourself wins — which is also the supported way to reword the theme without touching a component:

```ts
i18n: {
  supportedLanguages: { de, en },
  translations: {
    de: { payloadTheme: { onThisPage: 'Inhaltsverzeichnis' } },
  },
},
```

> Payload's admin panel is English-only until you list languages in `i18n.supportedLanguages` — that's a Payload default, not a theme one. The theme simply follows whatever you set there.

Missing your language? It's [one file](https://github.com/liderbektas/payload-theme/tree/main/packages/payload-theme/src/translations) — copy `en.ts`, translate the values, add one line to `index.ts`. PRs very welcome.

### A document outline that follows your scroll

Long edit forms get a sticky **"On this page" rail** pinned to the right edge of wide viewports: quiet tick bars at rest, a labeled panel on hover. Entries are the form's top-level sections — groups, collapsibles, blocks, arrays, and **every tab of a tabs field**. Click to scroll (or switch tab); the active section tracks as you read. Renders only when a document has 3+ sections, and never on small screens.

<img alt="Document outline" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/outline.png" width="100%">

### Blocks that read like a page outline

Structured content stops looking like stock Payload. Block and array rows render as **one unified list** — hairline-divided entries with a muted row number, a **per-block-type icon**, the block title, and quiet ghost actions. The theme ships icons for common slugs (`content`, `cta`, `hero`); give any project block a [lucide](https://lucide.dev) icon by name with `blocks.icons`:

```ts
payloadTheme({
  blocks: { icons: { gallery: 'images', quote: 'quote', faq: 'circle-question-mark' } },
})
```

Or bring your own artwork with one CSS custom property:

```scss
.blocks-field__block-pill-gallery {
  --pt-block-ico: url("data:image/svg+xml,..."); /* any 24×24 stroke SVG */
}
```

Adding rows is one consistent gesture everywhere — a full-width dashed bar that lights up in the accent on hover. The block-picker drawer shows shadcn-style cards.

<img alt="Blocks list with per-type icons" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/blocks.png" width="100%">

### Edit views: a real form layout, not a field pile

One content card with a **two-column field grid**: compact fields pair up (*Title | Slug*), wide surfaces keep the full row, everything stacks below 1024px. Inputs follow the shadcn language (thin borders, accent focus ring), checkboxes render as toggles, top-level groups sit in raised panels, and the sticky action bar — icons on every action — blurs the content scrolling underneath.

<img alt="Edit view" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/edit-view.png" width="100%">

Tabs, radio groups, JSON, code editors, date pickers, multi-selects, relationship fields — all themed:

<img alt="Tabs and field types" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/projects.png" width="100%">

### List views & a real media library

Tables become clean cards under a single-row toolbar — search, Columns/Filters pills and a solid **＋ Create New** on one line. Status and boolean values render as always-round neutral badges, and empty collections get an illustrated empty state.

<img alt="List view" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/list-view.png" width="100%">

<img alt="Media grid" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/media-grid.png" width="100%">

### Actually responsive — not just "it fits"

On the phone the panel becomes a product of its own: the sidebar turns into a **~300px drawer sliding over a blurred scrim** (tap the scrim to close — no clumsy ✕), the toggler wears the same panel mark as desktop, bulk actions wrap into tidy chip rows, stat cards stack, and edit views keep the exact same card language.

<p align="center">
  <img alt="Mobile drawer" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/mobile-drawer.png" width="32%">
  <img alt="Mobile list view" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/mobile-list.png" width="32%">
  <img alt="Mobile edit view, dark" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/mobile-edit-dark.png" width="32%">
</p>

### Dark mode, for free

Every surface, badge, card and glow is token-driven. Nested surfaces get *lighter* as they stack (never darker "wells"), fields inside raised panels sit flat with their borders doing the work, and the accent is remapped so it stays vivid on dark.

<img alt="Dark edit view" src="https://raw.githubusercontent.com/liderbektas/payload-theme/main/docs/edit-view-dark.png" width="100%">

---

## 🚀 Try it in 60 seconds

The repo ships a **full demo panel** — six collections, every field type, block-built pages, a seeded media library:

```bash
git clone https://github.com/liderbektas/payload-theme
cd payload-theme && pnpm install && pnpm build
cp dev/.env.example dev/.env
pnpm seed && pnpm dev
```

Open [http://localhost:3000/admin](http://localhost:3000/admin) and log in:

| User | Password | Role |
| --- | --- | --- |
| `dev@local.test` | `test1234` | Admin |
| `editor@local.test` | `test1234` | Editor |

Play with the header's theme customizer — accent, radius, color mode and layout all apply live. The panel ships with four languages enabled, so the Account page's language switcher shows the theme following along.

---

## Options

Everything is optional. This is the full surface:

```ts
payloadTheme({
  // A whole look in one word — accent + radius + typeface + neutral together:
  // 'zinc' | 'ocean' | 'forest' | 'sunset' | 'berry' | 'swiss'.
  // The same six the header customizer offers. Anything you also set
  // explicitly below wins over the preset.
  preset: 'ocean',

  // The one color that drives everything: buttons, active nav pill,
  // focus rings, selected rows, sparklines, the login glow... Any hex works.
  accent: '#e30613',

  // Corner rounding for the WHOLE panel: 'none' | 'sm' | 'md' | 'lg' | 'full'.
  radius: 'md',

  // Panel typeface: 'inter' | 'geist' (Google Fonts, loaded at runtime),
  // 'helvetica' | 'system' (pure font stacks, no network) — or any custom
  // CSS font-family stack (self-host the @font-face yourself).
  font: 'inter',

  // The gray family behind surfaces, borders and text:
  // 'zinc' | 'slate' | 'gray' | 'neutral' | 'stone'.
  neutral: 'slate',

  // Spacing: 'comfortable' | 'compact' (tighter controls, rows and grid).
  density: 'compact',

  // Content frame: 'inset' (rounded card on the gray field) | 'flat'.
  frame: 'inset',

  // Dark mode depth: 'deep' (near-black) | 'dim' (one rung softer).
  darkMode: 'dim',

  // Show the live theme customizer in the header (default: true).
  customizer: true,

  // Your logo — top of the sidebar AND above the login form.
  // A URL, or { light, dark } to swap artwork per color scheme.
  logo: { light: '/logo.svg', dark: '/logo-dark.svg' },

  // Rendered height of the logo: a number in px, or any CSS length.
  logoHeight: 28,

  // Where the sidebar logo links (default: the admin dashboard).
  logoLink: { href: '/', label: 'Website' },

  // Small mark, used as a fallback for the login logo.
  icon: '/mark.svg',

  // The user avatar in the sidebar/header user block. Omit it and the theme
  // honors Payload's own `admin.avatar` (gravatar or a custom Component),
  // falling back to the accent initials circle.
  //   'initials' | 'gravatar' | { field, size }
  avatar: { field: 'avatar' },

  // Copy on the login brand panel.
  login: {
    heading: 'Welcome back',
    tagline: 'Sign in to manage your content.',
  },

  // Sidebar + dashboard + palette icons per collection/global slug —
  // any icon name from lucide.dev. `dockedMinWidth` docks the sidebar on
  // laptops (see the options table).
  nav: {
    dockedMinWidth: 1280,
    icons: {
      posts: 'newspaper',
      media: 'image',
      users: 'users',
      settings: 'settings',
    },
  },

  // Block row icons per block slug — any icon name from lucide.dev.
  blocks: {
    icons: {
      gallery: 'images',
      quote: 'quote',
    },
  },

  // Your own React components below the built-in dashboard content.
  dashboard: {
    widgets: [
      '/components/widgets/StatisticsWidget#StatisticsWidget',
      { component: '/components/widgets/LastLoginWidget#LastLoginWidget', width: 'third' },
    ],
  },

  // Escape hatch: raw --pt-* token overrides, applied last.
  cssVariables: {
    '--pt-radius-card': '10px',
  },
})
```

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `preset` | `'zinc' \| 'ocean' \| 'forest' \| 'sunset' \| 'berry' \| 'swiss'` | — | Sets `accent`, `radius`, `font` and `neutral` together as one coherent identity. Each option you pass explicitly overrides its part. |
| `accent` | `string` (hex) | `#4f4ece` | Generates a full 50–950 color scale in OKLCH and colors every interactive element with it. |
| `radius` | `'none' \| 'sm' \| 'md' \| 'lg' \| 'full'` | `'md'` | Global corner rounding — buttons, inputs, badges, cards, tables, popovers and menu items all follow it. |
| `font` | `'inter' \| 'geist' \| 'helvetica' \| 'system' \| string` | Payload's font | Panel typeface. `inter`/`geist` load from Google Fonts at runtime; `helvetica`/`system` are pure stacks; any other string is used as a custom font-family stack. |
| `neutral` | `'zinc' \| 'slate' \| 'gray' \| 'neutral' \| 'stone'` | `'zinc'` | The gray family behind every surface, border and text rung (Tailwind's neutral palettes), light and dark. |
| `density` | `'comfortable' \| 'compact'` | `'comfortable'` | `compact` tightens input and button heights, table rows, the form grid and view padding. |
| `frame` | `'inset' \| 'flat'` | `'inset'` | `inset` floats the content in a rounded, bordered card; `flat` runs it edge to edge with one divider against the sidebar. |
| `darkMode` | `'deep' \| 'dim'` | `'deep'` | Dark-mode depth: `deep` puts the content on near-black, `dim` lifts every surface one rung. |
| `customizer` | `boolean` | `true` | Shows the live theme customizer in the header. `false` removes it and stops applying overrides users saved earlier. |
| `logo` | `string \| { light, dark }` | Payload logo | Image URL(s) shown at the top of the sidebar and above the login form. |
| `logoHeight` | `number \| string` | `26` | Rendered logo height — a number is px, a string is any CSS length. |
| `logoLink` | `{ href, label }` | — | Where the sidebar logo links, and that link's accessible name. Omit to link to the admin dashboard. |
| `icon` | `string \| { light, dark }` | — | Small mark, used as a login-logo fallback. |
| `avatar` | `'initials' \| 'gravatar' \| { field, size }` | Payload's `admin.avatar`, else initials | Where the user avatar comes from — see [User avatar](#user-avatar). |
| `login.heading` | `string` | `'Welcome back'` | Big heading on the login brand panel. |
| `login.tagline` | `string` | `'Sign in to manage your content.'` | Supporting line under the heading. |
| `nav.icons` | `Record<slug, iconName>` | folder icon | Maps collections/globals to [lucide](https://lucide.dev) icons — sidebar, dashboard cards and palette. |
| `nav.dockedMinWidth` | `number` (1025–1440) | — | Payload force-closes its nav at 1440px and below, and the theme shows it as a drawer there, so a 1440px laptop starts with no visible sidebar. Set this (e.g. `1280`) and from that width up to 1440px the sidebar is docked, open by default and collapsible with the header chip, as above 1440px. Below it the drawer stays. |
| `nav.collapsibleGroups` | `boolean \| 'collapsed'` | `false` | Fold and unfold each sidebar group from its label, as in Payload's own nav: `true` starts groups open, `'collapsed'` starts them closed. The group holding the current page always opens. Each user's choice is kept in their `nav` preference, shared with the stock panel, keyed by the group's label in their language. Adds a provider: run `payload generate:importmap` after turning it on. |
| `blocks.icons` | `Record<blockSlug, iconName>` | built-in glyph or layers icon | Maps block types to [lucide](https://lucide.dev) icons in the rows of blocks fields. Unknown icon names keep the default. |
| `dashboard.widgets` | `DashboardWidget[]` | `[]` | Custom components rendered below the built-in dashboard content. |
| `cssVariables` | `Record<string, string>` | — | Escape hatch: override any raw `--pt-*` token directly. |

## User avatar

The user block at the bottom of the sidebar (and the compact chip in the header) draws an accent circle with the user's initials by default. Three other sources are one option away:

```ts
payloadTheme({
  // 1. A field on your auth collection — an upload/relationship to a media
  //    collection, or a plain text field holding a URL. Dot paths reach into
  //    groups ('profile.photo'); `size` picks a named upload size.
  avatar: { field: 'avatar', size: 'thumbnail' },

  // 2. The Gravatar registered to the user's email.
  avatar: 'gravatar',

  // 3. The initials circle, explicitly — keeps it even when `admin.avatar` is set.
  avatar: 'initials',
})
```

Add the field to your auth collection like any other:

```ts
export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  fields: [{ name: 'avatar', type: 'upload', relationTo: 'media' }],
}
```

**Payload's own `admin.avatar` works too.** Leave the theme's `avatar` option out and whatever you set on the config decides — including a custom component:

```ts
export default buildConfig({
  admin: {
    // 'default' | 'gravatar' | { Component }
    avatar: { Component: '/components/MyAvatar#MyAvatar' },
  },
  plugins: [payloadTheme({ accent: '#e30613' })],
})
```

The component is rendered on the server (so it receives `payload`, `user`, `i18n` and `permissions` as props) and placed inside the theme's circle, which clips it and drops its accent fill. `admin.avatar: 'default'` means "Payload's default icon" — the theme reads that as its own default and keeps the initials.

> Payload also renders `admin.avatar.Component` into its own header account button, which this theme hides — so a custom component mounts twice per page. Keep it side-effect-free (or use the theme's `avatar` option instead) if that matters to you.

Resolution happens once per request in a server provider, so an upload relationship is looked up with access control applied and never fetched in the browser. Anything unresolvable — no field value, a deleted upload, no read access — falls back to initials rather than breaking the page.

## Dashboard widgets

The built-in dashboard always renders as-is — widgets are an *additional* area below it. Point each entry at a React component using Payload's standard import-map path convention:

```ts
payloadTheme({
  dashboard: {
    widgets: [
      // string form — 'half' width by default
      '/components/widgets/StatisticsWidget#StatisticsWidget',
      // object form — 'full' | 'half' | 'third'
      { component: '/components/widgets/LastLoginWidget#LastLoginWidget', width: 'third' },
    ],
  },
})
```

**Server components** receive the live Payload context as props:

```tsx
import type { DashboardWidgetServerProps } from 'payload-theme'

export const StatisticsWidget: React.FC<DashboardWidgetServerProps> = async ({ payload, user }) => {
  const drafts = await payload.count({
    collection: 'posts',
    overrideAccess: false,
    user,
    where: { _status: { equals: 'draft' } },
  })
  return <article className="pt-dash__card">…{drafts.totalDocs}…</article>
}
```

**Client components** (`'use client'`) receive no props — use Payload's hooks or the REST API. The plugin registers every widget in `admin.dependencies`, so `payload generate:importmap` picks them up automatically.

Reuse the theme's card classes (`pt-dash__card`, `pt-dash__card-head`, `pt-dash__card-label`, `pt-dash__card-body`, `pt-dash__card-count`, `pt-dash__card-caption`) if you want your widget to match the built-in stat cards.

## Under the hood

- **One accent, everywhere** — your hex becomes an 11-step OKLCH scale; every interactive element recolors consistently.
- **Smart dark mode** — the scale is re-mapped for dark (brighter accent step, never a naive inversion).
- **Automatic contrast** — text on the accent picks black or white by WCAG relative luminance.
- **Toggles, not checkboxes** — pure CSS; form behavior and accessibility untouched.
- **Zero runtime color math** — computed once at startup, injected as CSS custom properties. No FOUC, SSR-safe.
- **Non-destructive** — everything ships in `@layer payload`, overriding Payload's defaults without specificity wars or `!important`.
- **Zinc foundation** — Payload's neutral scale is retargeted to the shadcn zinc ladder, light *and* dark.
- **Icons via CSS masks** — glyphs are `currentColor` masks; they recolor with every state, accent and scheme.
- **Runtime restyling** — the customizer recomputes the accent scale client-side with the same engine the server uses.

## Fine-tuning with CSS variables

Every token is a plain CSS custom property:

```ts
payloadTheme({
  accent: '#0ea5e9',
  cssVariables: {
    '--pt-accent-subtle': 'oklch(0.95 0.03 240)',
  },
})
```

The important ones: `--pt-accent-50` … `--pt-accent-950`, `--pt-accent`, `--pt-accent-hover`, `--pt-accent-active`, `--pt-accent-subtle`, `--pt-accent-contrast`, `--pt-accent-ring`, plus the radius tokens `--pt-radius-ctl`, `--pt-radius-card`, `--pt-radius-item`, the status colors `--pt-ok` / `--pt-warn` / `--pt-danger` / `--pt-info` (each with a `-text` variant), the type scale `--pt-text-3xs` … `--pt-text-3xl`, the density tokens `--pt-ctl-h`, `--pt-cell-py`, `--pt-field-gap`, `--pt-section-gap`, the frame tokens `--pt-frame-inset`, `--pt-frame-radius`, `--pt-frame-shadow`, the list table's height cap `--pt-table-max-h`, and the per-block icon hook `--pt-block-ico`.

## What it touches

No component is forked and no file of yours is rewritten: the plugin adds keys to your Payload config and restyles the markup Payload already renders. This is the complete surface — worth a read before you layer your own customizations on top, and the first place to look when a Payload upgrade changes something.

**Config keys the plugin sets** ([`src/index.ts`](https://github.com/liderbektas/payload-theme/blob/main/packages/payload-theme/src/index.ts)):

| Key | Effect | What it is |
| --- | --- | --- |
| `admin.components.Nav` | **replaces** | The grouped icon sidebar, ⌘K pill and user block. Your `beforeNavLinks` and `afterNavLinks` render inside the menu, `beforeNav` under the search pill and `afterNav` above the user block; Payload's `NavGroup` and `nav__link` take the theme's look there. |
| `admin.components.views.dashboard.Component` | **replaces** | The stat-card dashboard. Your `beforeDashboard` and `afterDashboard` still render above and below it. |
| `admin.components.providers` | adds 5 (6 with `nav.collapsibleGroups`) | `BootScript` (replays the header customizer's overrides before the first paint, unless `customizer: false`), `AvatarProvider` (resolves the user avatar server-side), `ThemeStyles` (injects the `--pt-*` tokens, also on the logged-out pages), `ThemeProvider` (seeds the icon cache) and `ListQuickActions` (row-hover edit/delete). With `nav.collapsibleGroups`, also `NavGroupsProvider` (reads the user's folded groups for the first paint). |
| `admin.components.actions` | adds 1 | `HeaderActions` — customizer (unless `customizer: false`), light/dark toggle, user menu. |
| `admin.components.beforeLogin` | adds 1 | `LoginHero` — the brand panel. The split login layout only applies when it renders. |
| `admin.custom.payloadTheme` | adds 1 | The resolved theme config the client components read. |
| `admin.dependencies` | adds 1 per widget | So `generate:importmap` finds your `dashboard.widgets`. |
| `i18n.translations` | adds 1 namespace per language | The theme's own `payloadTheme:*` strings. Your keys are preserved and win; `supportedLanguages` and `fallbackLanguage` are untouched. |
| `admin.components.beforeListTable` *(upload collections)* | adds 1 | The grid/table toggle above media lists. |
| checkbox fields' `admin.components.Cell` | adds, only when unset | Boolean columns render as Yes/No chips instead of `true`/`false`. |

The two **replacements** are the only conflicts. If your project already sets a custom `Nav` or its own dashboard view, the theme overwrites it — plugins run in array order, so re-assign yours in a small transform *after* `payloadTheme()` and it wins:

```ts
plugins: [
  payloadTheme({ accent: '#0d9488' }),
  (config) => ({
    ...config,
    admin: { ...config.admin, components: { ...config.admin?.components, Nav: '/components/MyNav#MyNav' } },
  }),
]
```

Everything else is additive and order-preserving: your components stay, the theme's are appended after them.

Nothing else is read or written. Collections, fields, hooks, access control, endpoints and your data are untouched, and removing the plugin entry plus the CSS import returns you to a stock panel with no migration.

**Styles.** The whole stylesheet lives in `@layer payload`, which Payload pre-declares *after* its own `payload-default` layer — so the theme wins without `!important` and your own unlayered CSS still beats the theme. The exceptions are a handful of rules that must be unlayered because the Payload/third-party stylesheets they override are (empty-list results, thumbnail sizing, react-datepicker, toasts); they are isolated in one file, [`styles/overrides/unlayered.css`](https://github.com/liderbektas/payload-theme/blob/main/packages/payload-theme/src/styles/overrides/unlayered.css).

**On a Payload upgrade.** Two kinds of coupling can drift:

- **Class names.** The stylesheet targets Payload's own BEM classes (`.document-fields__fields`, `.blocks-field__rows`, `.collection-list .table`, …). If Payload renames one, the affected rules simply stop applying — stock styling shows through in that one spot. Nothing throws, nothing breaks functionally.
- **Rendered DOM.** Three enhancements work off the rendered markup rather than a schema: the row actions column (injected into list tables), the document outline (scans the edit form), and the media grid (a CSS reflow of the upload list table). All three fail soft — no column, no rail, a plain table — rather than erroring.

Everything else rides on public API (`@payloadcms/ui` hooks, the local API, REST routes from `config.routes`), so a breaking change there surfaces at build time instead of silently. The package is developed against the Payload version listed under [Requirements](#requirements) and each release is verified with a screenshot-regression suite across the whole panel; if a newer Payload shifts something before an update ships, [open an issue](https://github.com/liderbektas/payload-theme/issues) — a class-name fix is usually a one-line patch. Maintainers: the full coupling map and upgrade checklist live in [CONTRIBUTING.md](https://github.com/liderbektas/payload-theme/blob/main/CONTRIBUTING.md#keeping-up-with-payload).

## Requirements

- Payload **3.x** (peer range `^3.0.0`; developed and e2e-tested against **3.85**)
- Next.js **15+**, React **19**

## Troubleshooting

**"Component not found in import map"** — run `npx payload generate:importmap` after installing, then restart the dev server.

**Avatar still showing initials** — the avatar resolver is a registered component, so run `npx payload generate:importmap` and restart after upgrading. Then check the source: `avatar: { field }` needs a value on *that* user's document, and `avatar: 'initials'` (or `admin.avatar: 'default'`) deliberately keeps the initials.

**Styles not applying** — make sure `@import 'payload-theme/styles.css';` is in `src/app/(payload)/custom.scss`.

**Theme changes not showing in dev** — Turbopack caches aggressively; delete your app's `.next` folder and restart.

**`Invalid accent color: '…'`** — the accent must be a hex string like `#7c3aed`.

**`Cannot assign to read only property 'i18n' of object` in `next dev`** (sometimes `Cannot read properties of undefined (reading 'time')` / `'stack'`) — a Next 16 dev-only race, not a theme bug: React's debug info (every server component's props, which Payload fills with `i18n`, `req`, `payload` …) streams over a separate websocket, and reloading while it is still resolving throws. Production builds never send it. Turn the separate channel off in `next.config`:

```ts
const nextConfig = {
  experimental: { reactDebugChannel: false },
}
```

## License

MIT © [Lider Bektaş](https://github.com/liderbektas)

Found a bug or want a feature? [Issues and PRs welcome](https://github.com/liderbektas/payload-theme/issues).

---

## Development (this monorepo)

```
packages/payload-theme   the plugin (published to npm)
dev                      a Payload 3 playground app that consumes it
docs                     README screenshots
```

```bash
pnpm install
pnpm build          # build the plugin
pnpm seed           # seed the playground with demo content
pnpm dev            # start the playground at http://localhost:3000/admin
pnpm test           # unit + integration tests
pnpm lint           # eslint across the repo
pnpm --filter dev test:e2e     # Playwright against the real admin panel
pnpm --filter dev test:visual  # screenshot regression suite
```

See [CONTRIBUTING.md](https://github.com/liderbektas/payload-theme/blob/main/CONTRIBUTING.md) for the full guide and [CHANGELOG.md](https://github.com/liderbektas/payload-theme/blob/main/CHANGELOG.md) for history.
