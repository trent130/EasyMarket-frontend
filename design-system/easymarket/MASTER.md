# EasyMarket Frontend Design System

> Project-local source of truth for interface quality. Product identity comes
> from EasyMarket; craft rules are informed by modern design engineering.

## Product doctrine

EasyMarket is a trustworthy, content-first campus marketplace for students.
The interface should feel resourceful, clear, warm, and dependable. Listings,
prices, condition, seller context, and the next useful action come before
decoration.

Avoid generic AI-generated patterns: oversized gradient heroes without a job,
excessive glass panels, arbitrary rounded cards, decorative motion, hover-only
actions, and screens where every element competes for attention.

## Visual language

- Body type: Geist, using `--font-sans`.
- Display type: Bitter, using `--font-display`, for page titles and section
  headings only.
- Surfaces: warm parchment in light mode and deep navy in dark mode. Cards use
  the existing `card-surface` treatment and should not accumulate extra blur or
  shadow layers.
- Icons: Lucide for new Tailwind UI; existing MUI icons remain valid in legacy
  dashboard components. Never use emoji as structural icons.
- Radius: use the existing scale, with `rounded-md` for controls and
  `rounded-2xl`/`rounded-3xl` for intentional content surfaces.
- Content width: use the shared `container` and `max-w-7xl` limits. Do not
  introduce fixed desktop widths that overflow on small screens.

## Semantic color tokens

Use Tailwind semantic tokens instead of raw colors in components:

| Role | Light | Dark | Token |
| --- | --- | --- | --- |
| Page background | warm cream | deep navy | `background` |
| Main text | near-black | near-white | `foreground` |
| Elevated surface | soft cream | dark navy | `card` |
| Secondary text | slate gray | light gray | `muted-foreground` |
| Primary action | deep green | bright green | `primary` |
| Accent/status | amber | amber | `accent` |
| Destructive action | red | red | `destructive` |
| Divider/focus | warm gray/green | blue-green | `border`, `ring` |

Text and meaningful icons must meet a 4.5:1 contrast ratio. Functional color
must be paired with text, an icon, or a semantic state; never rely on color
alone.

## Spacing and layout

- Keep the 4/8px rhythm: 4, 8, 12, 16, 24, 32, 48, 64.
- Use mobile-first layouts and test at 375px, 768px, 1024px, and 1440px.
- Preserve readable text measure: roughly 35–60 characters on mobile and
  60–75 on desktop.
- Reserve space for async images and content. Prefer `aspect-ratio`, `fill`
  with a positioned parent, or explicit image dimensions.
- Use `min-h-11` for primary controls and a visible `focus-visible` state.
- Fixed or sticky UI must not cover focused controls or scroll content.
- Use `min-h-[100dvh]`/`h-[100dvh]` for viewport-height shells rather than
  relying on `100vh` on mobile.

## Interaction and motion

Motion tokens:

| Token | Duration | Use |
| --- | --- | --- |
| Fast | 150ms | press, hover color, small icon feedback |
| Standard | 200ms | state changes, focusable surfaces |
| Slow | 300ms | drawers, meaningful content entry |

- Animate `transform` and `opacity`; avoid animating layout dimensions.
- Use deceleration for arrivals and acceleration for exits. Exits should feel
  faster than entrances.
- Keep motion to one or two purposeful elements per view. Every animation must
  communicate cause and effect.
- All motion must remain interruptible and must never block input.
- Respect `prefers-reduced-motion`; remove continuous motion and reduce entry
  transitions when requested.
- Moving previews and carousels need an accessible pause/stop control. The
  homepage listing preview is the reference implementation.
- Do not put `transition: all` on global selectors or shared components.

## Component rules

- Use native links for navigation and native buttons for actions. Do not nest
  buttons inside links or make an entire card an anchor when the card contains
  independent actions.
- Icon-only controls need an accessible name and state (`aria-label`, plus
  `aria-pressed`/`aria-expanded` when applicable).
- Forms need visible labels, associated controls, inline errors, and loading
  feedback. Preserve input value and allow password managers and paste.
- Loading states should reserve layout space and expose a polite status to
  assistive technology. Use skeletons for content expected to take longer than
  a brief interaction.
- Empty and error states should explain what happened and offer the next useful
  action where one exists.
- Prefer shared `Button`, `Input`, `Dialog`, `Sheet`, `EmptyState`, and
  `LoadingState` primitives before adding one-off variants.

## Review gate

Before considering a UI change complete:

- Check keyboard navigation and focus visibility.
- Check labels, names, roles, and live status announcements.
- Check 375px portrait and landscape, tablet, and desktop layouts.
- Check light and dark contrast independently.
- Check reduced motion and a slow-loading path.
- Check image dimensions, lazy loading, and no horizontal overflow.
- Check that controls provide feedback without shifting layout.
- Run TypeScript and lint checks, then inspect the complete diff.
