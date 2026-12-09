# Cabs design system

Source of truth: the Doop canvas **`R_ws3-SFO1`** (frames from 2026-12-09 13:59). Two layers on one
system:

- **Playful** — Bricolage Grotesque, heavy weights, tight tracking. Headings, brand, dialog titles.
- **Clean product UI** — DM Sans, white surfaces on a light canvas, blue primary, 1px hairlines, soft
  shadows. Everything else.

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
`--sun #FFC744`, `--pink #F49DBF`, `--purple #7950A1`. The landing category rail is the one
product surface that borrows `--sun` for its icon circle.

Card and wash tokens (currently unused, keep for canvas parity): `--cardline`, `--cardfooter`,
`--skywash`, `--honeywash`, `--rosewash`, `--sagewash`, `--plumwash`, `--creamwash`, and the
grounds `--coolground`, `--warmground`, `--greenground`, `--violetground`.

Radii: `rounded-pill` 999px, `rounded-card` 20px, `rounded-group` 22px (group cards),
`rounded-panel` 24px (panels, dialogs, banners), `rounded-[17px]` card covers, `rounded-[12px]`
inputs, `rounded-[34px]` phone mock.

Shadows: `shadow-card` `0 8px 24px rgba(25,34,53,.07)`, `shadow-panel`
`0 8px 26px rgba(25,34,53,.05)`, `shadow-nav` `0 2px 10px rgba(25,34,53,.05)`. No blurred shadow
above 26px, and no hard offset shadows outside the landing hero.

Page background: `--canvas` with two fixed radial glows — lilac at `2% 0%` (55% mix) and peach at
`98% 0%` (64% mix), both fading out by 50%.

## Type

| Role | Family                             | Size / weight                 |
| ---- | ---------------------------------- | ----------------------------- |
| h1   | `--playful` (Bricolage Grotesque)  | 48px, 780, -.052em, line 1.08 |
| h2   | `--playful`                        | 23px, 720, -.025em            |
| h3   | `--playful`                        | 17–19px, 800                  |
| body | `--interface` (DM Sans)            | 13–18px, 1.5                  |
| hero | `--hero` (Fraunces) — landing only | 76px, 900, tight tracking     |

The Explore h1 sits on the gradient band and is `--text`. The landing hero is the single place
that keeps Fraunces, Space Grotesk (phone mock), the paper palette, checker strip and sticker
faces.

## Components

- **Header** (72px, sticky): `surface` bar with a 1px `line` bottom border. Brand = 28px rotated
  gradient square (`10px 10px 10px 4px`, mint→lilac, two dots) plus `cabss.` at 26px extrabold,
  tracking -.03em. Nav = plain 14px/650 links in `--muted`, hover `--text`; the **active item is
  `--text` with a 3px `--primary` underline** (inset 3px, radius top 4px). Right = bell (44px
  circle), primary `Create activity` pill (44px, mint plus glyph), then the identity circle (44px,
  `--lilac`, 750 initials). `Header` takes a `variant` (`app` | `public`): the public one, used by
  `/`, `/sign-in` and `/sign-up`, keeps the brand plus an `Explore` link and the auth actions.
  The nav wraps under the brand below `lg`.
- **GroupCard** (`ActivityCard`): surface, 1px line, `rounded-group`, `shadow-card`, cover image
  155px at `object-position: center 37%` that scales 1.03 on hover, category line in `--primary`
  (12px/700), title in DM Sans 19px/750 (-.028em), `when · where`, organizer, then a footer of
  overlapping initials chips (29px, 2px surface ring) and a `View group ›` primary link.
  Full moves the category line to `--text`; cancelled or past greys the cover.
  `data-testid="activity-card"`.
- **ActivityList**: 1 column → 2 at `sm` → 3 at `lg`, 20px gap; `data-testid="activity-list"`.
- **Page / PageHeading / SectionTitle / Panel**: shared 1180px measure, `px-5`/`sm:px-8`,
  `pt-10`/`sm:pt-12`; Panel is a white surface with a hairline and `shadow-panel`.
- **Action**: 44px tall, 650 label (14px, 13px at `sm`), `12px 20px` padding, pill radius, 2px
  primary focus outline, `active:scale(.97)`. `primary` = `--primary` fill with surface label and
  a brightness hover, `dark` = text fill, `outline` = surface + hairline (hover `--tint`),
  `ghost` = primary text, no border.
- **Field / TextInput / TextArea / SelectInput**: bold 14px label, 1px line control, 12px radius,
  12px padding, **18px input type**, `accent-color: --primary`, focus = primary border plus a 2px
  primary outline at 1px offset, muted placeholder. Errors inline in `text-destructive`.
- **ConfirmDialog**: surface popup, hairline, `rounded-panel`, `shadow-card`; playful 26px/1.08
  title (-.04em), 15px/1.4 description, outline cancel + primary confirm.
- **Person** (`person.tsx`): 44px rounded-square (16px) avatar, mint for the organizer, lilac and
  peach alternating for participants, 700 name with the role in muted 12px underneath.
- **CategoryRail** (`/`): five pill chips with 34px tinted icon circles, linking into
  `/explore?category=…`, translate -2px with a primary border on hover.
- **Agenda panels** (`/me`): Going (`border-top: 4px mint`, surface→mint wash) and Organizing
  (lilac top border) side by side, stacked below 900px. Rows are full-width links with a 1px
  divider, 16px/700 title, muted meta and a primary `›`; a `--tint` date chip (`SAT 12 DEC`,
  11px/750) sits above the first row.
- **Activity details**: a 229px cover hero (`rounded-[26px]`, image plus a bottom `rgba(25,34,53,.92)`
  gradient) with the white h1 and status on top, then two columns (18px gap) — a 2-column `dl` and
  What to know on the left, Who's going (auto-fit `minmax(130px,1fr)` people grid) and the actions
  on the right.
- **Explore hero**: the heading sits on a `view-head` band — `radial-gradient` peach over a 110°
  lilac→mint `linear-gradient`, 28px radius, h1 in `--text`, with the `Search & filters` outline
  action.

## Status

| State                | Treatment                                                          |
| -------------------- | ------------------------------------------------------------------ |
| `open`               | category line in `--primary` reads `N spots left`                  |
| `full`               | category line reads `Full` in `--text`; cover stays, join disabled |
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
- Do keep headings in Bricolage and everything else in DM Sans.
- Do keep the paper palette, checker strip, sticker faces and Fraunces inside the landing hero.
- Don't add dark mode, gradients as page backgrounds, or hard offset shadows on product chrome.
- Don't show mock or client-side fallback data when a procedure fails — use the honest empty,
  signed-out or cancelled state.
