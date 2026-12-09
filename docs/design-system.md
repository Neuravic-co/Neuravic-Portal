# Design system

The portal follows the Neuravic design file: white and pale-indigo surfaces, one strong blue, navy panels for emphasis,
rounded cards and pill-shaped controls. All styling is hand-written CSS in [`nfe/styles/`](../nfe/styles), imported by
[`nfe/app/globals.css`](../nfe/app/globals.css) in this order:

| File | Holds |
| --- | --- |
| `tokens.css` | Colours and fonts for the light and dark themes |
| `base.css` | Element defaults, focus ring, `.visually-hidden`, keyframes |
| `ui.css` | Shared components and small utilities (below) |
| `layout.css` | Portal header, navigation, account menu, footer |
| `auth.css` | Sign-in and sign-up pages |
| `overview.css`, `pims.css`, `tools.css`, `benefits.css`, `support.css`, `calendar.css`, `teams.css` | One file per section, for styles only that section uses |

Use the tokens, not raw colours, for anything that changes with the theme. Fixed colours are fine on the navy panels
and for category colours (leave types, offices), which stay the same in both themes.

## Colour tokens

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#ffffff` | `#070a12` | Page and card background |
| `--surface` | `#eef2ff` | `#0b122a` | Bands, segmented controls, empty bars |
| `--tile` | `#f4f7ff` | `#090e1c` | Upload areas and quiet tiles |
| `--ink` | `#0b0f1f` | `#e8eaf6` | Text |
| `--muted` | `#5a5f6e` | `#93959b` | Secondary text |
| `--line` | `#e2e8fa` | `#1a2140` | Hairlines and card borders |
| `--field` | `#c9d3f5` | `#2a3560` | Input borders, dashed boxes |
| `--blue` | `#365bff` | `#7c93ff` | Links, primary buttons, current tab |
| `--ok-*`, `--warn-*`, `--bad-*` | | | Background and text pairs for notices and status pills |

Navy panels use `--navy`, `--navy-2`, `--navy-glow`, `--periwinkle` and `--mist` in both themes.

## Type

Fonts are loaded with `next/font/google` and self-hosted at build time:

| Token | Fonts | Use |
| --- | --- | --- |
| `--font-sans` | Inter, then Noto Sans Arabic | Body text (15 px) |
| `--font-display` | Space Grotesk, then Noto Sans Arabic | Headings (`.h1`, `.h2`) |
| `--font-grotesk` | Space Grotesk | Numbers in stats and the wordmark |

## Components (`ui.css`)

| Component | Classes | Notes |
| --- | --- | --- |
| Buttons | `.btn`, `.btn-2`, `--sm`, `--xs`, `--row`, `--wide`, `--danger`, `.link-btn`, `.close-btn` | `.btn` is the blue pill, `.btn-2` the outlined one |
| Fields | `.lbl`, `.fld`, `.field-title`, `.field-error`, `.field-hint`, `.password` | `nfe/components/ui/form-fields.tsx` builds labelled fields with errors |
| Notices | `.notice`, `--ok`, `--warn`, `--bad`, `--sm`, `--plain`, `.callout`, `.empty` | `FormAlert` shows a form's result |
| Tabs | `.seg`, `.seg-sm`, `--rounded` | `nfe/components/ui/segmented.tsx`; links with `aria-current="page"` |
| Chips | `.chip-row`, `.chip` | Filters and the account menu's language and theme |
| Cards | `.tcard`, `--row`, `--roomy`, `--spacious`, `.tool`, `.band` | `.band` is the pale header block at the top of each section |
| Figures | `.stat`, `.figure`, `--outlined`, `.ring` | `nfe/components/ui/progress-ring.tsx` draws the rings |
| Lists | `.kv`, `.kv-grid`, `.line-item`, `.step`, `.trow`, `.thead`, `.tbl` | Label and value rows, rows with an action, numbered steps, tables |
| Marks | `.pill`, `.tag`, `.tone-*`, `.swatch`, `.dot`, `.avatar`, `.icon-tile`, `.logo-tile` | Status, categories, initials and brand logos |
| Layout | `.col`, `.row-wrap`, `.grid`, `--2` to `--5`, `.main-col`, `.side-col`, `.gap-*`, `.center` | Flex and grid helpers used across pages |

## Themes and languages

- The theme (`light` or `dark`) and language (`en` or `ar`) are cookies set from the account menu. The root layout
  writes them to `<html data-theme lang dir>`, so the first paint is already right.
- Arabic switches the page to right to left. Use logical properties (`margin-inline-start`, `inset-inline-end`) so
  layouts mirror on their own. The org chart is drawn left to right in both languages.

## Accessibility

- Every control is a real link, button or form field; tabs are links with `aria-current`.
- `:focus-visible` shows a 2 px blue outline everywhere.
- Notices use `role="status"`, errors `role="alert"`.
- Buttons that only show an icon or a symbol have an `aria-label`.
