# Contributing to the EasyMarket frontend

Thanks for helping improve the EasyMarket frontend (Next.js App Router +
TypeScript). This guide covers the local workflow. Participation is covered by
the [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting started

1. Read the [README](README.md) setup: Node.js 18.18+, Yarn 1.x,
   `cp .env.example .env.local`, `yarn install --frozen-lockfile`.
2. Enable the pre-commit hook once per clone: `yarn hooks:install`
   (it sets `core.hooksPath` to `.githooks` and runs the code-size guard).
3. Fork the repository and create a branch from `main`:
   `git checkout -b fix/my-fix`.

## Before you open a pull request

Run the same checks CI runs:

```bash
yarn type-check   # tsc --noEmit
yarn lint         # eslint
yarn test         # vitest
yarn build        # next build (catches prerender errors)
```

`yarn check-all` runs the type check and lint together, and `yarn size-check`
checks every tracked code file against the 500-line cap.

## Code size rules

Keep each code file at 500 lines or fewer and each commit under 1,000 changed
lines where practical. Split large changes into smaller, logical commits. The
pre-commit hook enforces both limits; intentional bulk work can bypass the
commit guard with `ALLOW_LARGE_COMMIT=1 git commit ...`.

When a file grows past 500 lines, split it into a directory named after the
module (`app/services/api/unified.ts` -> `app/services/api/unified/`) with
cohesive sub-modules and re-exports in `index.ts`. For App Router pages, keep
`page.tsx` as a thin route entry and move pieces into `_components/`,
`_hooks/` and `_lib/` next to it. Full policy:
[docs/code-size-rules.md](docs/code-size-rules.md).

## Project conventions

- Routes live under `app/`; the `@` import alias maps to `app/`.
- Private folders are prefixed with `_` so they are not treated as routes.
- Shared UI primitives live in `app/components/ui/`; API clients in
  `app/services/api/`.
- Follow the design system in
  [design-system/easymarket/MASTER.md](design-system/easymarket/MASTER.md).
  Known drift is tracked in
  [design-system/easymarket/DRIFT-REVIEW.md](design-system/easymarket/DRIFT-REVIEW.md).
- Prefer the shared primitives (`Button`, `Input`, `Dialog`, `Sheet`,
  `EmptyState`, ...) over one-off markup.

## Commit and pull request conventions

- Use a short, scoped subject such as `fix(cart): keep the quantity when a
  product is re-added` or `docs: add the accessibility statement`.
- Keep one concern per commit; do not mix a refactor with a behaviour change.
- In the pull request, describe what changed, why, and how you tested it.
  Link the issue it closes (`Closes #123`). Include screenshots for UI changes.
- CI must pass. A maintainer reviews every pull request before merge.

## Reporting issues

Use the GitHub issue templates for bugs and feature requests. Include the
browser/device when the problem is visual.

**Security vulnerabilities:** do not open a public issue. Follow
[SECURITY.md](SECURITY.md).

**Accessibility barriers:** see [ACCESSIBILITY.md](ACCESSIBILITY.md) for
supported environments and how to report them.
