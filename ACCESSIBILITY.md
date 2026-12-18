# Accessibility

EasyMarket is a marketplace for students, and a barrier in the UI can exclude
someone entirely. Accessibility is treated as a product requirement, not an
afterthought.

## Our commitment

- Aim for **WCAG 2.2 level AA** on user-facing pages.
- Semantic HTML first, keyboard operability, visible focus, sufficient
  contrast, labelled controls, and respect for `prefers-reduced-motion`.
- Treat an accessibility report with the same priority as a functional bug.

These principles are part of the design system
([design-system/easymarket/MASTER.md](design-system/easymarket/MASTER.md)).

## Supported environments

- **Browsers:** the last two stable versions of Chrome, Firefox, Safari and
  Edge on desktop.
- **Mobile:** responsive layouts down to 320px wide, on iOS Safari and Android
  Chrome (last two stable versions).
- **Assistive technology:** we aim to work with screen readers (VoiceOver,
  NVDA), keyboard-only navigation, and browser zoom up to 200%. These
  combinations are tested best-effort, not exhaustively.
- **Reduced motion:** layouts honour the operating-system setting where
  animations exist.

The backend lives in the
[EasyMarket repository](https://github.com/trent130/EasyMarket); its
accessibility statement covers the API and Django admin surfaces.

## Known limitations

- There has been no formal external WCAG audit yet.
- [design-system/easymarket/DRIFT-REVIEW.md](design-system/easymarket/DRIFT-REVIEW.md)
  lists open accessibility and consistency gaps (focus styles on some inputs,
  missing autocomplete attributes, label associations, the calendar's
  react-day-picker v9 styles, and an overlay that can swallow clicks).
- Some screens mix MUI and Radix primitives; behaviour inherited from those
  libraries (focus traps, announcements) is as good as the library versions
  pinned in `package.json`, but not uniformly audited.
- Payment and dashboard pages are the least tested with assistive technology.

## Reporting a barrier

Please open a GitHub issue titled `Accessibility: <short summary>` and add the
`accessibility` label. Include:

- The page or URL involved.
- What you expected and what happened instead.
- Browser, operating system, and assistive technology (for example NVDA on
  Firefox, VoiceOver on Safari).
- Steps to reproduce, plus a screenshot or recording when possible.

If the report contains personal or sensitive information, contact the
maintainers privately first. Security issues go through
[SECURITY.md](SECURITY.md), never a public issue.

We triage accessibility reports with other bugs, and will say in the issue when
a fix ships or when something is a documented limitation.

## Contributing

Accessibility fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and
[docs/code-size-rules.md](docs/code-size-rules.md) before opening a pull
request, and prefer the shared UI primitives over one-off markup.
