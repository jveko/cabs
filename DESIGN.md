# Cabs design system

Drawn from the Doop canvas **cabs**. The product is a paper notebook: warm `paper`, fat `ink`
outlines, hard offset shadows, sticker-coloured panels. Light only — there is no dark mode and
native controls are forced to `color-scheme: light`.

Tokens live in `apps/web/src/styles.css` (`:root` + `@theme inline`), so Tailwind classes such as
`bg-paper`, `text-ink`, `bg-sun`, `border-ink`, `rounded-card`, `rounded-pill`, `pop` and `checker`
are the only way to reach them. Never hardcode a hex value in a component.

## Tokens

| Token        | Value     | Use                                                 |
| ------------ | --------- | --------------------------------------------------- |
| `--paper`    | `#F8E9D3` | Page background, checkerboard light squares         |
| `--ink`      | `#211B20` | Text, 2px borders, hard shadows, phone frame        |
| `--ink-soft` | `#5B4F45` | Secondary copy, meta lines, inactive nav            |
| `--sun`      | `#FFC744` | Primary action, `open` badge, stickers, active chip |
| `--pink`     | `#F49DBF` | Hero panel, `full` badge, cancel surfaces           |
| `--purple`   | `#7950A1` | Kickers, detail terms, "you're going", focus ring   |
| `--cream`    | `#FFF8EC` | Cards, panels, inputs, dialog surfaces              |
| `--muted`    | `#F0DFC4` | `cancelled` / `past` badges, disabled fills         |
| `--danger`   | `#B23A2F` | Form error text only                                |

Shapes: `rounded-card` 20px (cards, panels, dialog), `rounded-pill` 999px (buttons, chips, badges),
`rounded-[12px]` inputs, `rounded-[34px]` phone mock. Shadow is never blurred: `pop-sm` 3px,
`pop` 4px, `pop-lg` 9px, all `0 0 var(--ink)`-hard. `checker` is a 20px conic-gradient strip used
along panel and footer edges. `face` is the two-eye doodle used inside stickers.

## Type

Two variable fonts, imported from `@fontsource-variable`:

- **Fraunces** (`font-display`, headings and the `cabss.` wordmark) at weight 900, tight tracking;
  the wordmark and the "Make a plan / Find your people" hero are italic.
- **Space Grotesk** (`font-sans`, body) 17px body, 1.45 line-height.

Scale: hero `clamp(44px, 7vw, 88px)` · page title `clamp(34px, 5vw, 52px)` · section title
`clamp(26px, 3.4vw, 34px)` · card title 19px · body 15–17px · meta 13px · badge 11–12px uppercase
with `tracking-wider`.

## Components (`apps/web/src/components`)

- **Action** — `ActionLink` / `ActionAnchor` / `ActionButton` + `actionClass`. Pill, 2px ink
  border, bold label, `pop-sm`. Variants: `sun` (primary, hovers pink), `pink` (destructive-ish,
  hovers sun), `cream` (secondary), `plain` (text-like). Sizes: `sm`, `md`, `lg`. Hover lifts
  −2px, press drops +3px and removes the shadow. Minimum tap target 44px.
- **ActivityCard / ActivityCardSkeleton** — cream card, category · status line, display title,
  when · where, host. Whole card is the link to `/activities/$activityId`; `data-testid="activity-card"`.
- **ActivityList** — responsive grid, 1 column → 2 at `sm` → 3 at `lg`, 20px gap;
  `data-testid="activity-list"`.
- **Page / PageHeading / SectionTitle / Panel** — shared measure (max 1180px, `px-5` → `sm:px-8`)
  and rhythm. `PageHeading` takes `kicker` (purple, uppercase), title and optional actions.
- **Field / TextInput / TextArea / SelectInput** — bold label, 12px radius control, 2px ink border,
  cream fill, purple focus outline; errors render inline in `text-destructive`.
- **ConfirmDialog** — Base UI alert dialog on a cream card with `pop-lg`; used for cancel/leave.
- **Header / Footer** — sticky paper header with the `cabss.` wordmark, ink underline for the active
  nav item, "Create activity" pill; footer ends in a `checker` strip.

## Status and badges

| State                  | Colour                               |
| ---------------------- | ------------------------------------ |
| `open`                 | `bg-sun` pill, ink text              |
| `full`                 | `bg-pink` pill                       |
| `cancelled` / `past`   | `bg-muted` pill, ink-soft text       |
| "You're going"         | `bg-purple` pill, `text-cream`       |
| Category chip (active) | `bg-sun pop-sm`; inactive `bg-cream` |

Danger is presentational only: destructive actions use a `pink` action or dialog tone, never red.

## Layout rules

Mobile first. Gutters 20px, 32px from `sm`. Vertical rhythm 24–32px between blocks, 40–64px
between sections, 20px in grids. Cards always stack to one column under `sm`; the header wraps its
nav onto a third row instead of hiding links. Every interactive element is at least 44px tall.

## Screen → Doop frame

| Screen                                   | Route                     | Doop frame                  |
| ---------------------------------------- | ------------------------- | --------------------------- |
| Landing                                  | `/`                       | `xQ3GtWcTCu`                |
| Explore feed                             | `/explore`                | `RR3FpdVyZE`                |
| Search and category filters              | `/explore?category=…&q=…` | `2y_vB4MW4Z`                |
| Activity detail (open)                   | `/activities/$activityId` | `gdpux5AqfR`                |
| Create activity                          | `/activities/new`         | `B2-Syc2gbl`                |
| My activities (tabs)                     | `/me`                     | `HdXSD3W0ZG`                |
| Notifications (empty)                    | `/notifications`          | `4RQff59sGV`                |
| Profile (signed in / out)                | `/profile`                | `0WY05M7ZGg` / `M-lwc0_jSg` |
| Detail variants: full, joined, cancelled | detail route              | `gdpux5AqfR` variants       |

## Do

- Use tokens and the shared components; a new screen is `Page` + `PageHeading` + panels/cards.
- Keep the 2px ink border and hard offset shadow pair on every surface.
- Use `Intl` in WIB (`Asia/Jakarta`) for dates — server and client HTML must match.
- Honour the agreed `data-testid`s on the interactive elements.

## Don't

- Don't add dark mode, gradients as backgrounds, blur-based shadows or Radix primitives.
- Don't hardcode colours, font stacks or radii in components.
- Don't show mock or client-side fallback data when a procedure fails; show the honest empty or
  signed-out state.
