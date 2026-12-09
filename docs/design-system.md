# Design system

The portal uses the palette of the main Neuravic site (ink, slate, paper, muted, electric blue) arranged as a working
tool: a dark navigation rail beside a light, quiet content area, with a full dark theme.

Source files: [`app/globals.css`](../app/globals.css) (tokens, layout, components, pages) and
[`app/theme.css`](../app/theme.css) (loaded after it: dark theme, depth, motion, command palette). Always use the
tokens below instead of hard-coded colours; hard-coded values will not follow the theme.

## Colour tokens

### Light (default)

| Token | Value | Use |
| --- | --- | --- |
| `--ink` | `#070a12` | Sidebar and hero background, deepest brand colour |
| `--slate` | `#121824` | Secondary dark surfaces |
| `--paper` | `#f5f7fa` | Page background |
| `--surface` | `#ffffff` | Cards, tables, inputs |
| `--line` / `--line-strong` | `#e4e7ee` / `#d0d5dd` | Borders and dividers |
| `--text` / `--text-2` / `--muted` | `#101828` / `#475467` / `#667085` | Primary, secondary and tertiary text |
| `--blue` | `#365bff` | Brand accent, primary buttons, focus, links, current page |
| `--blue-hover` / `--blue-soft` / `--blue-text` | `#4d6fff` / `#eef1ff` / `#2443d6` | Hover, tinted backgrounds, text on tint |
| `--green` / `--green-soft` | `#12805c` / `#e8f6f0` | Success, manager role, open source |
| `--amber` / `--amber-soft` | `#b54708` / `#fef4e6` | Warning, expected (lunar) holidays |
| `--red` / `--red-soft` | `#c4320a` / `#fdeeea` | Errors, destructive actions |

### Dark

Applied when the person picks Dark, or when they pick System and the OS prefers dark
(`:root[data-theme="dark"]` and `@media (prefers-color-scheme: dark)` with `:root:not([data-theme="light"])`).

| Token | Dark value |
| --- | --- |
| `--paper` / `--surface` | `#0a0e18` / `#111826` |
| `--line` / `--line-strong` | `#202a3c` / `#2f3b54` |
| `--text` / `--text-2` / `--muted` | `#e9edf5` / `#a6b0c4` / `#8893a9` |
| `--blue` / `--blue-hover` / `--blue-text` | `#4a6bff` / `#6b86ff` / `#9fb2ff` |
| `--green`, `--amber`, `--red` | `#3fd0a0`, `#f5a74a`, `#ff7a59` (soft variants are 13 to 16% alpha tints) |

Extra theme tokens exist so components with their own colours follow the theme: `--table-head`, `--table-hover`,
`--cell-muted`, `--cell-weekend`, `--alert-*-text`, `--danger-line`, `--warn-line`, `--warn-bg`, `--tree-line`,
`--glass`, `--blue-glow`.

### Theme selection

The choice (System, Light, Dark) is stored in the `nv_theme` cookie. The root layout reads it on the server and sets
`data-theme` on `<html>`, so the first paint already has the right colours with no flash. "System" sets no attribute
and the media query decides.

## Typography

| Role | Font | Notes |
| --- | --- | --- |
| Brand and headings | `termina` (Adobe Fonts / Typekit kit `okn5dwf`) | Wide display face from the main site. `termina-fallback` (Arial and friends, `size-adjust: 138%`) prevents layout shift while it loads |
| Body and UI | System UI stack (`ui-sans-serif`, `system-ui`, Segoe UI, Roboto…) | Fast and familiar |
| Numbers | `font-variant-numeric: tabular-nums` | Tables, stats and calendar |

Base size is `0.9375rem` (15 px) with `line-height: 1.5`. Typekit is the only third-party origin the CSP allows besides
`self`.

## Shape, depth and motion

| Token | Value | Use |
| --- | --- | --- |
| `--radius` / `--radius-sm` | `0.75rem` / `0.5rem` | Cards and panels / inputs and small controls |
| `--shadow` | subtle 1 px | Resting cards |
| `--shadow-lg` | long soft shadow | Hovered cards, palette, menus |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | All transitions |
| `--sidebar-w` | `16.5rem` | Navigation rail width |

Motion is deliberate and small: cards lift 3 px on hover, primary buttons lift 1 px, content fades in with a short
stagger, and the overview hero has a faint blueprint grid. `prefers-reduced-motion: reduce` disables animation.
A print stylesheet hides navigation and chrome.

## Layout

```
┌───────────┬──────────────────────────────────────────┐
│ Sidebar   │  .main                                   │
│ (ink)     │   ┌ .content ───────────────────────────┐│
│  brand    │   │ .page-head  title + description     ││
│  Overview │   │ .grid / .card / .table / .tabs …    ││
│  Workspace│   │                                     ││
│  · PIMS   │   └─────────────────────────────────────┘│
│  · Team   │                                          │
│  · Tools  │                                          │
│  · Cal.   │                                          │
│  · IT     │                                          │
│  ⌘K search│                                          │
│  user·theme·sign out                                 │
└───────────┴──────────────────────────────────────────┘
```

- **Shell** (`components/app-shell.tsx`): fixed sidebar with a Workspace nav, command palette button, user block,
  theme toggle and sign-out. A skip link jumps to `#content`.
- **Small screens**: the sidebar becomes an off-canvas menu opened from a top bar; a scrim and Escape close it, and
  `body.nav-open` stops background scroll. The minimum supported width is `17.5rem`.
- **Auth pages** (`.auth`): a centred form beside a branded panel, no shell.

## Components

All class names are plain BEM-style CSS. Reuse these before inventing new ones.

| Component | Classes | Notes |
| --- | --- | --- |
| Page header | `.page-head` | Title, description and optional actions; `components/page-header.tsx` |
| Card | `.card`, `.grid`, `.grid--stats`, `.grid--split` | Base container; hover lift on `.stat--link` and `.tile` |
| Stat tile | `.stat`, `.stat__value` | Numbers on Team Manager |
| Module tile | `.tiles`, `.tile` | Overview shortcuts, driven by `lib/nav.ts` |
| Buttons | `.btn`, `.btn--primary`, `--ghost`, `--quiet`, `--small`, `--wide`, `--icon`, `--danger`, `--danger-outline`, `--on-dark` | Primary has a blue gradient and glow |
| Badge | `.badge`, `--blue`, `--green`, `--amber`, `--red` | Roles, status, tool licence |
| Form | `.form`, `.field`, `.input`, `.input--compact`, `.password` | `components/form-fields.tsx`; errors under each field |
| Alert | `.alert--success`, `--info`, `--error` | Form results and notices |
| Table | `.table-wrap`, `.table` | Tinted header, hover row, tabular numbers |
| Tabs and filters | `.tabs`, `.toolbar`, `.filter-bar`, `.search` | Tools and directory |
| Progress | `.progress` | Profile completeness |
| Avatar | `.avatar`, `--lg`, `--sm`, `--more`, `.avatars` | Initials on a tinted disc; `components/avatar-stack.tsx` |
| Tool card and logo | `.tool`, `.logo`, `--dark`, `--mono` | Logos from Simple Icons; lettered tile when none exists |
| Calendar | `.cal`, `.cal__day`, `--out`, `--weekend`, `.legend`, `.date-tile` | Month grid with holiday markers |
| Hierarchy tree | `.tree`, `.node`, `--root`, `--entity`, `--team`, `--muted`, `--empty`, `.people-grid`, `.person-chip` | Entity → Team → People, drawn with CSS lines (`--tree-line`) |
| Team card | `.teams`, `.team-card`, `.team-meta` | Team Manager grid |
| Inline form | `.inline-form`, `--danger`, `.danger` | Rename, delete and role change in place |
| Command palette | `.palette`, `.palette__item` | Native `<dialog>`; `Ctrl K` / `⌘K` |
| Support actions | `.actions-grid`, `.action`, `.status-row`, `.faq` | IT toolkit |

### Status colour meaning

| Colour | Meaning |
| --- | --- |
| Blue | Brand, primary action, Admin role, current location |
| Green | Success, Manager role, open source |
| Amber | Caution, expected (not yet confirmed) holidays, team lead highlight |
| Red | Error and destructive actions |
| Grey | Neutral, Member role |

Colour is never the only signal: roles and states always carry a text label.

## Accessibility

- Visible `:focus-visible` outline (2 px blue, 2 px offset) everywhere; inputs add a soft ring.
- Skip link, `aria-current="page"` on navigation, `aria-label` on icon-only buttons, `aria-expanded` and
  `aria-controls` on the menu button, decorative icons marked `aria-hidden`.
- The command palette is a real `<dialog>` with a listbox pattern and keyboard navigation.
- Both themes keep text and status colours at readable contrast; the dark theme uses lighter tint text
  (`--blue-text`, `--alert-*-text`) on tinted backgrounds.
- Reduced motion is respected; the page works at 280 px width and at 200% zoom.
- Forms keep entered values after a failed submit and attach messages to the field they belong to.

## Voice and copy

Plain, short sentences, second person ("Enter your full name."). Errors say what to do next. Security messages never
reveal whether an account exists ("If an account exists for that address, we have emailed it a link").

## Brand assets

- `public/assets/neuravic-mark.png`: the logo mark, used as favicon and in the shell. Cached for a week.
- `components/brand-mark.tsx`: the mark as inline SVG for the sidebar and auth panel.
- Browser theme colour is `#070A12` (ink) in both schemes.

## Adding to the design

1. Reuse an existing class or token first.
2. New colours must be tokens defined for light and dark (in `globals.css` and both blocks of `theme.css`).
3. Put base layout and component rules in `globals.css`; visual polish and theme overrides in `theme.css`.
4. Check both themes, a 320 px screen and keyboard use before merging.
