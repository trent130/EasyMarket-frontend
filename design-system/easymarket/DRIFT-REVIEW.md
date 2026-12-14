# Design Drift Review

> Consolidated audit of `EasyMarket-frontend` against `MASTER.md` and the motion/craft
> rules. Produced by six parallel audits (UI primitives, shell/nav, storefront pages,
> auth/payment, dashboard, product components + theme). Severity: H = broken or
> contradicts the system, M = visible inconsistency, L = polish.

## Fix status (first pass)

Applied and verified with type-check, lint, the full test suite (195 tests) and a
production build:

- Radius foundation: `--radius` restored to `0.625rem`, `--radius-control` added,
  MUI controls aligned to 8px, shared `Card` at `rounded-3xl`.
- Dead CSS removed from `globals.css` (legacy grid/product/search/sidebar/MUI blocks,
  custom `line-clamp-2`, `animate-glow`, 404 float keyframes).
- Shared container: `Layout` no longer wraps pages in an unconstrained MUI
  `Container`; `Footer`, `page-view`, `contact` and payment/auth shells use the
  shared `max-w-7xl` wrapper.
- Broken behavior: enable-2fa overlay no longer swallows clicks; calendar primitive
  migrated to react-day-picker v9 keys; `LoadingState` skeletons fill their wrapper;
  signup errors announce with `role="alert"`; conversation menu has an accessible
  name.
- Motion: bare transitions tokenized across primitives, sidebar, mobile nav, search
  and forms; press scales normalized to `0.98`; hover lifts moved off `duration-slow`;
  shadow transitions replaced by transform; 404 animation removed.
- Icons: Radix/MUI/react-icons replaced with Lucide in Tailwind UI files; theme
  toggle migrated off MUI; rating glyph replaced by `Star`.
- Loading/error states: cart and search use layout-reserving skeletons; page-view
  uses `ErrorState` with retry; payment spinners unified with `role="status"`.
- Forms: control radius unified; auth autocomplete added; contact labels associated;
  `PaymentForm` uses the shared `Input` with `focus-visible`; CategoryForm uses shared
  primitives.
- Data display: analytics charts use `--chart-*` tokens; money formatting unified via
  `formatPrice`; payment hero backgrounds aligned; dashboard product/message cards
  animate transform; my-product actions meet the 44px target; `dvh` used in the
  messages detail card.

Still open (larger structural refactors): one shared dashboard page-header and table
shell across the 12 dashboard pages; the remaining content-width variants on
individual pages; sheet-vs-dialog open duration; RoleGuard/DashboardHeader control
sizes; dashboard empty-state actions; `TrendingProducts`/`FeaturedProducts` skeleton
heights; and the homepage category cards that hover-lift without being links.


## Verified baseline (not drift)

- No `transition-all`, no `scale(0)` entrances, no `ease-in` entrances, no
  `duration-500+`, no raw palette colors in Tailwind classes outside those listed below.
- `hoverOnlyWhenSupported` is enabled globally and `prefers-reduced-motion` is handled
  globally (`app/globals.css:575-605`), so per-component hover gating is not flagged.
- Motion tokens exist and are wired into Tailwind (`--motion-fast/standard/slow`,
  `--ease-standard/decelerate/accelerate`; `tailwind.config.ts:24-33`).
- Dropdown/select/tooltip use trigger-aware transform origins, `zoom-in-95` (no
  `scale(0)`), decelerate on entry / accelerate on exit. Tooltip has instant-open
  support for adjacent tooltips.
- All page `h1`s use `font-display`; icons in the storefront are Lucide-only.

## 1. Foundations

| Before | After | Why |
| --- | --- | --- |
| `--radius: 1rem` (`globals.css:43`) so `rounded-md`=14px, `rounded-lg`=16px=`rounded-2xl` | `--radius: 0.625rem` (md≈8px, lg=10px) and keep 2xl/3xl for surfaces | The radius scale collapses: controls and cards are visually identical, `rounded-lg` no longer means 8px |
| Three control radii: MUI 12px `!important` (`globals.css:519`, `MuiThemeProvider.tsx:110,120`), Tailwind md 14px, shape 16px | One `--radius-control` consumed by MUI and Tailwind | Same control looks different in legacy MUI vs Tailwind pages |
| `card` primitive `rounded-2xl` (`ui/card.tsx:11`) but every raw content surface is `rounded-3xl` | Make `Card` `rounded-3xl` or let `card-surface` own radius | Callers override the primitive; surfaces disagree |
| Large volume of dead CSS: `.title`, `.product-image-container`, `.text-truncate-2`, `.product-grid-*`, `.responsive-product-grid`, `.sidebar-link`, `.search-*`, `.mobile-search-container`, `.tablet-search`, `.MuiGrid-*`, `.MuiAppBar-root`, `.MuiTableCell-root` (`globals.css:144-343,492-573`) | Delete dead blocks; move live MUI overrides into `MuiThemeProvider` | Dead/conflicting CSS with `!important` fights the theme |
| Custom unlayered `.line-clamp-2` with forced `max-height:3em; line-height:1.5` (`globals.css:175-183`) | Delete; use Tailwind's built-in `line-clamp-2` | Overrides the utility and clips text at non-default font sizes |
| `.animate-glow` at 2.2s (`globals.css:433`) and dead `.animate-float` + inline `float 20/24/28s` (`not-found.tsx:17-22`) | Delete or express with motion tokens; add reduced-motion handling | Arbitrary durations and a class defined nowhere |

## 2. Layout and containers

| Before | After | Why |
| --- | --- | --- |
| Three content widths: MUI `Container maxWidth={false} padding:0` (`Layout.tsx:8`), `container px-6` (`Footer.tsx:80`), `max-w-7xl px-4 sm:px-6 lg:px-8` (`Navbar.tsx:40`) | One wrapper `mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8` shared by all three | MASTER requires the shared container; content aligns with nothing today |
| Pages use `px-4`, `px-6`, `md:px-12`, `lg:px-16`, `max-w-6xl` (contact), `max-w-4xl` (page-view) | Same shared wrapper everywhere | Inconsistent gutters page to page |
| `min-h-[60vh]` (`RouteGuard.tsx:101,111,119`), `min-h-[50vh]` (`dashboard/messages/[id]/page.tsx:128`) | `60dvh` / `50dvh` | MASTER: dvh for viewport shells |
| `pt-5` (`ClientWrapper.tsx:20`) stacks with `marginTop: 2rem` (`Layout.tsx:8`) | One spacing source on the 4/8 rhythm (`pt-6` or `mt-8`) | 52px double top offset, 20px off-rhythm |

## 3. Motion

| Before | After | Why |
| --- | --- | --- |
| Hover lift `transition-transform duration-slow` (`page.tsx:418`, `category/page.tsx:137`) | `duration-fast` (or standard for a large lift) | 300ms is the drawer/content-entry token; hover is a fast interaction |
| Bare `transition-colors` in `DashboardSidebar.tsx:78,107`, `DashboardMobileNav.tsx:55,73`, `SearchBar.tsx:55,76`, `ErrorBoundary.tsx:40`, `tabs.tsx:32`, `toggle.tsx:10`, `table.tsx:61`, `input.tsx:11`, `dropdown-menu.tsx:91,107,131`, `dialog.tsx:47`, `sheet.tsx:66` | Add `duration-fast ease-standard` (or the right token) | Falls back to Tailwind's built-in cubic-bezier(0.4,0,0.2,1) instead of the project curve |
| Navbar sticky shadow `duration-standard` without easing (`Navbar.tsx:36`) | Add `ease-standard` | Same reason |
| Shadow is the animated property: `transition-shadow` (`dashboard/textbooks/page.tsx:305`, `dashboard/messages/page.tsx:282`), `box-shadow` in MUI card transition (`UnifiedProductCard.tsx:207`) | Animate `transform`/`opacity` only; keep shadow static | MASTER: never animate paint-heavy properties |
| Press scales outside range: `active:scale-[0.99]` (`category/page.tsx:137`, `BaseDashboard.tsx:266,291`, `UnifiedProductCard.tsx:340`), `hover:scale-1.02` without press (`UnifiedProductCard.tsx:340`) | `active:scale-[0.98]` matching `ui/button.tsx:9` | Press feedback must read immediately and consistently |
| Sheet opens 300ms (`sheet.tsx:23,33`) while Dialog opens 200ms (`dialog.tsx:24,41`) | Pick one modal scrim duration (document if drawer stays slower) | Same scrim, two speeds |
| Sheet base class uses broad `transition` (`sheet.tsx:33`) | Drop it and rely on enter/exit animations, or scope to `transition-[transform,opacity]` | Broadest shorthand on a shared surface |
| `SelectItem`/`SelectTrigger` have no transition (`select.tsx:21,81`) while dropdown items do | Add tokenized transitions | Same interaction, different feel |
| Select items snap while dropdown items ease | Same | Consistency |

## 4. Interaction and feedback

| Before | After | Why |
| --- | --- | --- |
| `Toggle` sm = 36px (`toggle.tsx:20`), `Button` sm = 40px (`button.tsx:22`), dashboard icon buttons 40px (`DashboardHeader.tsx:40,65`), search affordances 34-40px (`DashboardHeader.tsx:55`, `Navbar.tsx:84`), sidebar sign-out no `min-h-11` (`DashboardSidebar.tsx:107`) | `min-h-11` for primary/touch controls; 44px hit area minimum | MASTER: min-h-11; touch targets |
| Pressables without `:active`: `TabsTrigger`, `Toggle`, calendar days, sidebar/mobile nav links, `ErrorBoundary` retry, signup role cards, dashboard cards/day cells, my-product icon actions | Add `active:scale-[0.98]` (or a token-based active state) + `duration-fast` | Buttons must feel responsive to press |
| `ErrorBoundary.tsx:40` one-off button: no tokens, no active, no focus ring, no min-h | Use shared `Button` | Duplicate of the primitive, missing its guarantees |
| 404 pill links: hand-rolled `rounded-full px-6 py-3 duration-standard` (`not-found.tsx:47-62`) | `<Button asChild size="lg">` | Controls use `rounded-md`; shared button brings press + focus |
| Signup role cards `transition-colors` without active (`signup/page.tsx:189`) | `duration-fast ease-standard active:scale-[0.98]` | Same |
| Homepage category cards have `hover:-translate-y-1` but are not links (`page.tsx:415-427`) | Wrap in `Link` or remove the lift | Affordance must match behavior |
| Homepage CTA `min-h-9` and press scale not transitioned (`page.tsx:263`) | `min-h-11`, include `transform` in transition | Target size + eased press |

## 5. Icons

| Before | After | Why |
| --- | --- | --- |
| Four icon systems: `@mui/icons-material` (`UnifiedProductCard.tsx:24`, dashboards, `ThemeToggle.tsx:5-6`), `react-icons/fi` (`ProductFilter.tsx:23`), `@radix-ui/react-icons` (`dialog.tsx:5`, `sheet.tsx:7`, `dropdown-menu.tsx:5-9`), Lucide, plus hand-rolled SVGs (`ProductConditionSelect.tsx:118`) | Lucide everywhere in Tailwind UI; MUI only in untouched legacy MUI components | MASTER: Lucide for new Tailwind UI |
| Rating glyph `★` (`UnifiedProductCard.tsx:321`) | Lucide `Star` with `aria-hidden` | Never glyph as structural icon |

## 6. Loading, empty and error states

| Before | After | Why |
| --- | --- | --- |
| Four loading patterns: cart full-page spinner (`cart/page.tsx:162`), wishlist skeleton (`wishlist/page.tsx:73`), search text line (`search/page.tsx:276`), page-view skeleton (`page-view/page.tsx:45`) | One shared skeleton approach for content lists | Inconsistent and text line reserves no space |
| `LoadingState` skeleton renders 16px bars inside `h-[250px]`/`h-[300px]` wrappers (`LoadingState.tsx:52-54`, `TrendingProducts.tsx:41`, `FeaturedProducts.tsx:41`); my-product/dashboard skeletons likewise are bars, not the final layout (`my-product/page.tsx:233`, `dashboard/page.tsx:16-21`) | Mirror the loaded layout in the skeleton (grid + per-item height), on-rhythm heights (`h-64`/`h-72`) | Loading states must reserve layout space |
| `page-view` error is a bare red text with no next action (`page-view/page.tsx:54-61`) | `ErrorState` with retry + back link | Empty/error states explain and offer the next action |
| Empty states without actions (`customers/page.tsx:194`, `textbooks/page.tsx:291`, `my-product/page.tsx:238`) | Pass an action label/handler | MASTER: offer the next useful action |
| Signup error banner lacks `role="alert"` (`signup/page.tsx:265`) | `role="alert"` like every sibling auth page | Assistive technology must hear errors |
| Two payment spinners (`payment/[orderId]/page.tsx:65` vs `payment/success/page.tsx:54,120`) | One shared spinner with `role="status"` | Consistency + announcement |
| Auth loading feedback split: spinner on signin/forgot/reset, text swap on signup/enable-2fa (`signup/page.tsx:275`, `enable-2fa/page.tsx:182,220`) | Same inline spinner pattern | Same form family |

## 7. Forms and controls

| Before | After | Why |
| --- | --- | --- |
| Auth inputs override to `rounded-xl` (`signin/page.tsx:106,148,165`, `signup/page.tsx:117`, `forgot/page.tsx:66`, `enable-2fa/page.tsx:216`, `reset/page.tsx:96,120`) while `Button` is `rounded-md` | Drop the override; use `Input`'s radius | Control radius must be one value |
| Search filters `rounded-2xl` input, `rounded-xl` selects (`search/page.tsx:190,207,226`) | `rounded-md`, or use shared `Input`/`Select` | Same page, three radii |
| `PaymentForm` bypasses `Input`, uses `focus:` ring (`PaymentForm.tsx:94-100`) | Shared `Input` + `focus-visible:ring-2 ring-ring ring-offset-2` | Ring on mouse click; primitive guarantees lost |
| Ad-hoc textareas `rounded-lg` + `focus:` (`dashboard/orders/page.tsx:327`, `orders/[id]/page.tsx:299`) | Shared `Textarea` | Same |
| CategoryForm 1px `focus:ring-1` + one-off inputs (`CategoryForm.tsx:23-42`) | Shared `Input`/`FormField` | Global focus ring is 2px |
| Unreachable `focus:` styles on non-focusable Badge (`badge.tsx:6`) | Drop, or `focus-visible:` on an interactive variant | Dead state styles |
| Dead `data-[state=open]` classes on dialog/sheet close buttons (`dialog.tsx:47`, `sheet.tsx:66`) | Remove or implement hover/press consistently | `Close` never receives `data-state` |
| Missing autocomplete: signin password, signup email/confirm (`signin/page.tsx:160-170`, `signup/page.tsx:127-137,224-234`) | `current-password`, `email`, `new-password`, `username` | Password managers must work |
| Contact labels not associated (`contact/page.tsx:69-95`) | `id` + `htmlFor` (or `Label`/`FormField`) | MASTER: associated controls |
| `prose` classes inert, no typography plugin (`page-view/page.tsx:66`) | Enable plugin or explicit styles | Article gets no typographic treatment |

## 8. Accessibility

| Before | After | Why |
| --- | --- | --- |
| Icon-only dropdown trigger without name (`dashboard/messages/page.tsx:332-334`) | `aria-label` + `h-11 w-11` hit area | Icon-only controls need names |
| `ThemeToggle` MUI `IconButton` 40px with MUI icons (`ThemeToggle.tsx:48-52`) | Lucide Sun/Moon button, `h-11 w-11`, active scale | Consistency + target size |
| enable-2fa overlay can swallow clicks: `absolute inset-0 noise-overlay` without `pointer-events-none`, container without `relative z-10` (`enable-2fa/page.tsx:143-144`) | Add `pointer-events-none` to overlay and `relative z-10` to container | The overlay intercepts input on the form |

## 9. Data display and page consistency

| Before | After | Why |
| --- | --- | --- |
| Dashboard headers in two systems: MUI `Box/Typography` (users, settings, analytics) vs Tailwind pill + `font-display` (orders, customers, textbooks, ...) | One shared `DashboardPageHeader` | Same role, two designs |
| Tables differ: shadcn `Table` in rounded wrapper (orders, customers), MUI `TableContainer/Paper` (users), bare `Table` (orders/[id]); sort control `min-h-10 rounded` vs `min-h-11 rounded-md` | One table shell + density; `min-h-11 rounded-md` sort | Consistency across dashboard |
| `rounded-lg`/`rounded-xl` on content cards (`textbooks/page.tsx:305`, `my-product/page.tsx:255`, `orders/[id]/page.tsx:169,252`) while headers use `3xl` | `2xl` content, `3xl` hero, `md` controls | Radius hierarchy |
| Analytics chart palette raw hex (`analytics/page.tsx:131-132`) | `hsl(var(--chart-1..5))` | Tokens already exist |
| Raw whites/blacks: `rgba(255,255,255,.9)` (`UnifiedProductCard.tsx:255,292`), `bg-black/30 bg-white/20 text-white` (`ResponsiveProductImage.tsx:58-60`), `text-white` (`PaymentForm.tsx:125`), `color: 'white'` (`BaseDashboard.tsx:279`), `bg-[#00A550]` (`page.tsx:304`) | Semantic tokens (`bg-background/90`, `bg-foreground/30`, `text-primary-foreground`, `bg-success`, brand token for M-Pesa) | Theme-aware colors only |
| Money formatting differs: `formatPrice` (`payment/[orderId]/page.tsx:91`) vs `KES {amount.toFixed(2)}` (`success/page.tsx:88`, `PaymentForm.tsx:80`) | `formatPrice` everywhere | Same currency, three formats |
| Payment shells ignore the sticky header: `min-h-[100dvh]` (`payment/[orderId]/page.tsx:50,64,71`, `success/page.tsx:39,53,60`) while reset-password uses `calc(100dvh-80px)` | `calc(100dvh - header)` or hide Navbar on checkout | Header covers content |
| Payment hero backgrounds differ: `bg-mesh` vs `bg-background` (`[orderId]/page.tsx:72`, `success/page.tsx:61`) | One treatment | Sibling pages |
| Contact header is centered `card-surface` while every listing page uses `bg-mesh` + left badge (`contact/page.tsx:38-48`) | Reuse the `bg-mesh` header | Shared page-header pattern |
| Navbar mobile menu has no enter/exit motion while dashboard mobile nav uses `Sheet` (`Navbar.tsx:159-160`) | Same `Sheet` primitive or a tokenized `data-state` transition | Same component, two behaviors |
| Navbar mobile links omit the tokenized transition used by the desktop link (`Navbar.tsx:179,182,188,189` vs `:168`) | Add `transition-colors duration-fast ease-standard` | Same list |
| Search/ProductSort/ProductFilter fixed widths: `w-[180px]` (`ProductSort.tsx:28`), `width: 300` (`ProductFilter.tsx:247`) | `w-full sm:w-44`, `width: min(300px, 85vw)` | No fixed desktop widths |
| One-off controls instead of primitives: raw button `rounded-lg` (`addProductButton.tsx:19-25`), re-declared default Button variant (`ProductForm.tsx:364-370`), native checkbox (`ProductForm.tsx:250-256`) | Shared `Button`/checkbox | Prefer primitives |
| Card variants diverge: MUI card translateY+shadow, no press; simple card `hover:scale-1.02 active:scale-0.99`; `minHeight: 3.375rem` (54px) | One shared card primitive; `active:scale-[0.98]`; `min-h-14` | Same card, two implementations |
| Calendar arbitrary values: `min-h-[88px] sm:min-h-[120px]`, `rounded-sm`, `text-[10px]`, `w-[calc(100%-2rem)]` (`calendar/page.tsx:348,372,390,406,457`) | `min-h-24 sm:min-h-32`, `rounded-md`, `text-xs`, `max-w-lg` | 4/8 rhythm and radius |
| Calendar primitive targets react-day-picker v8 keys (`nav_button`, `day`) but v9 is installed (`calendar.tsx:28-31,45-48`, `package.json:47`) | v9 keys: `button_previous`, `button_next`, `day_button`, `month_grid`, `weekdays`, `weekday`, `week`; explicit small size resetting min-height | Styles silently never apply; 28×44 ovals |
| `RoleGuard` uses MUI `CircularProgress` + `minHeight: 400px` while `RouteGuard` uses a Tailwind spinner (`RoleGuard.tsx:8,36-42` vs `RouteGuard.tsx:101-103`) | One `GuardLoading` component with tokens | Same guard, two designs |

## Recommended fix order

1. **Foundations first**: radius scale (`--radius`), control radius token, container
   wrapper, dead CSS removal. These touch everything else.
2. **Broken behavior**: enable-2fa overlay pointer events, calendar v9 API, skeleton
   layout reservation, `role="alert"`, missing `aria-label`.
3. **Consistency sweeps**: motion tokens on bare transitions; press states; icon
   unification to Lucide; one page-header/table/loading pattern.
4. **Polish**: raw color replacements, money formatting, payment shells, autocomplete.
