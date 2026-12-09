# Cabs design system

Source of truth: the Doop canvas **`R_ws3-SFO1`** (frames from 2026-12-09 13:59). Two layers on one
system:

- **Playful** — Bricolage Grotesque, heavy weights, tight tracking. Headings, brand, card titles.
- **Clean product UI** — the system interface font, white surfaces on a light canvas, blue primary,
  1px hairlines, soft shadows. Everything else.

Tokens live in `apps/web/src/styles.css` (`:root` + `@theme inline`). Use the Tailwind classes that
map to them (`bg-canvas`, `bg-surface`, `text-text`, `text-body`, `border-line`, `bg-primary`,
`text-primary`, `bg-tint`, `bg-lilac`, `bg-mint`, `bg-peach`). Never hardcode a hex value.

## Tokens

| Token       | Value     | Use                                                 |
| ----------- | --------- | --------------------------------------------------- |
| `--canvas`  | `#F2F4F8` | Page background (plus lilac/peach glows at the top) |
| `--surface` | `#FFFFFF` | Cards, panels, header base, inputs                  |
| `--text`    | `#192235` | Primary text, dark buttons and the active nav pill  |
| `--muted`   | `#536079` | Body copy, secondary labels, meta lines             |
| `--line`    | `#DCE2EC` | Every 1px border and divider                        |
| `--primary` | `#2853D5` | Links, focus rings, active chips, the Explore h1    |
| `--tint`    | `#E7EDFF` | Soft blue fills, icon chips, empty-state glow       |
| `--lilac`   | `#DFDCFF` | Header wash, participant avatars, logo gradient     |
| `--mint`    | `#DFF7EC` | Organizer avatar, positive fills, logo gradient     |
| `--peach`   | `#FFE7DE` | Canvas glow, cancellation banner                    |
| `--danger`  | `#C13B2F` | Form error text only                                |

Hero decoration only — never page chrome: `--paper #F8E9D3`, `--cream #FFF8EC`, `--ink #211B20`,
`--sun #FFC744`, `--pink #F49DBF`, `--purple #7950A1`.

Radii: `rounded-pill` 999px, `rounded-card` 20px, `rounded-group` 22px (group cards),
`rounded-panel` 24px (panels, dialogs, banners), `rounded-[17px]` card covers, `rounded-[12px]`
inputs, `rounded-[34px]` phone mock.

Shadows: `shadow-card` `0 8px 24px rgba(25,34,53,.07)`, `shadow-panel`
`0 8px 26px rgba(25,34,53,.05)`, `shadow-nav` `0 2px 10px rgba(25,34,53,.05)`. No blurred shadow
above 26px, and no hard offset shadows outside the landing hero.

Page background: `--canvas` with two fixed radial glows — lilac at `2% 0%` (55% mix) and peach at
`98% 0%` (64% mix), both fading out by 50%.

## Type

| Role      | Family                             | Size / weight                 |
| --------- | ---------------------------------- | ----------------------------- |
| h1        | `--playful` (Bricolage Grotesque)  | 48px, 780, -.052em, line 1.08 |
| h2        | `--playful`                        | 23px, 720, -.025em            |
| h3 / card | `--playful`                        | 17–19px, 800                  |
| body      | `--interface` (system UI)          | 13–16px, 1.5                  |
| hero      | `--hero` (Fraunces) — landing only | 76px, 900, tight tracking     |

The Explore h1 is `text-primary`. The landing hero is the single place that keeps Fraunces, Space
Grotesk (phone mock), the paper palette, checker strip and sticker faces.

## Components

- **Header** (78px, sticky): `header-wash` (68% surface over lilac, 1px lilac/line bottom border,
  backdrop blur). Brand = 28px rotated gradient square (`10px 10px 10px 4px`, mint→lilac, two dots)
  plus `cabss.` at 24px extrabold, tracking -.07em. Nav = `nav-pill` container, 13px/660 items;
  the **active item is a dark `--text` pill with surface text**. Right = bell icon button (44px
  circle), dark `Create activity` pill with a mint plus glyph, then the identity chip (`AuthButtons`
  seam, replaced by Clerk's `UserButton` on the auth branch). The nav wraps under the brand below
  `lg`.
- **GroupCard** (`ActivityCard`): surface, 1px line, `rounded-group`, `shadow-card`, cover image
  175px at `object-position: center 38%`, category line (`Running · 2 spots left`), playful title,
  `when · where`, organizer, then a footer of overlapping initials chips (29px, 2px surface ring)
  and a `View group ›` primary link. Cancelled and past cards render their cover greyed out.
  `data-testid="activity-card"`.
- **ActivityList**: 1 column → 2 at `sm` → 3 at `lg`, 20px gap; `data-testid="activity-list"`.
- **Page / PageHeading / SectionTitle / Panel**: shared 1180px measure, `px-5`/`sm:px-8`,
  `pt-10`/`sm:pt-12`; Panel is a white surface with a hairline and `shadow-panel`.
- **Action**: `primary` (blue fill, white label), `dark` (text fill, surface label),
  `outline` (surface + hairline), `ghost` (primary text). Sizes `sm | md | lg`, pill radius, 2px
  primary focus outline, no movement on hover.
- **Field / TextInput / TextArea / SelectInput**: bold 13px label, 1px line control, 12px radius,
  12px padding, `accent-color: --primary`, 2px primary focus outline. Errors inline in
  `text-destructive`.
- **ConfirmDialog**: surface popup, hairline, `rounded-panel`, `shadow-card`; outline cancel +
  primary confirm.
- **Tabs** (`/me`): pill container on a surface with a dark active pill, matching the header nav.

## Status

| State                | Treatment                                                          |
| -------------------- | ------------------------------------------------------------------ |
| `open`               | category line reads `N spots left` (muted)                         |
| `full`               | category line reads `Full`; cover stays, join disabled             |
| `cancelled` / `past` | category line reads `Cancelled` / `Already happened`; greyed cover |
| Joined               | mint `You're going` pill + mint banner on the detail               |
| Hosting              | tint `You're hosting` pill                                         |
| Seats                | detail intro + `Spot` row keep `data-testid="seats-left"`          |

## Cover photos

`apps/web/public/covers/{running,cycling,football,hiking,concert,boardgames}.jpg`, mapped in
`features/discover/cover.ts`: running→running, cycling→cycling, football/basketball/badminton→
football, hiking/camping→hiking, concert/festival→concert, boardgames/other→boardgames. The contract
has no image field, so the cover is **presentational only**.

## Screens → Doop frames

| Route                     | Frame                                                                        |
| ------------------------- | ---------------------------------------------------------------------------- |
| `/` landing               | `xQ3GtWcTCu`                                                                 |
| `/explore`                | `RR3FpdVyZE`; filters `2y_vB4MW4Z`                                           |
| `/activities/$activityId` | `gdpux5AqfR`; joined `lJPRAB5dcR`, full `SGT41qqVLy`, cancelled `nAW-aPU_wS` |
| `/activities/new`         | `B2-Syc2gbl`                                                                 |
| `/me`                     | `HdXSD3W0ZG`; manage `eZ7LDNPR0x`, participants `ROSGnZBPAu`                 |
| `/notifications`          | `4RQff59sGV`                                                                 |
| `/profile`                | `0WY05M7ZGg`; organizer `M-lwc0_jSg`                                         |
| `/sign-in`, `/sign-up`    | `GYIogdu2cj`, `rm_qgTC0Zo` (auth branch)                                     |
| mobile                    | `hh9Xzuncnp`, `hDUwoVI_ku`, `L5TB7PKnvE`, `8iyJbPFi4i`                       |

## Do / Don't

- Do put content on `surface` panels over the `canvas`; 1px `line` borders, soft shadows.
- Do keep headings in Bricolage and everything else in the system font.
- Do keep the paper palette, checker strip, sticker faces and Fraunces inside the landing hero.
- Don't add dark mode, gradients as page backgrounds, or hard offset shadows on product chrome.
- Don't show mock or client-side fallback data when a procedure fails — use the honest empty,
  signed-out or cancelled state.
