# Code size rules

Two limits keep the codebase reviewable:

| Rule | Limit | Enforced by |
| --- | --- | --- |
| Maximum file size | 500 lines per code file | `scripts/check-code-sizes.mjs` (pre-commit + CI) |
| Maximum commit / diff size | 1,000 changed lines (additions + deletions), per file or per commit | `scripts/check-code-sizes.mjs` (pre-commit, with an explicit bypass) |

The limits are a nudge, not a law of nature: they exist so a reviewer can read a
change in one sitting and so a module keeps a single, nameable responsibility.
Split a change rather than raising the limit.

## Scope and exclusions

The file cap applies to tracked TypeScript, JavaScript and CSS files
(`.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.css`). It is checked against the
**staged content** in the index, so a partially staged file is judged by what
would actually be committed.

Excluded from the file cap: `node_modules/`, `.next/`, `coverage/`, `dist/`,
`build/`, `next-env.d.ts`, `*.min.js`, `*.min.css`, `*.map`.

Excluded from the commit guard: `node_modules/`, `.next/`, `coverage/`,
`yarn.lock`, `package-lock.json`, `*.lock`, `*.snap`, `__snapshots__/`.

Non-code files (Markdown, JSON fixtures, images) are not capped. Add a new
extension to `CODE_EXTENSIONS` in `scripts/check-code-sizes.mjs` if the project
starts tracking another code language.

## Installing the hook

The hook is a plain shell script in `.githooks/`, so no dependency is needed.
Once per clone:

```bash
yarn hooks:install        # git config core.hooksPath .githooks
```

The hook runs both guards on every commit.

## Running the checks locally

```bash
# Staged changes, exactly what the hook sees:
yarn size-check:staged

# Every tracked file, what CI runs:
yarn size-check
```

## When a commit is legitimately large

Intentional bulk work - imported fixture data, a vendored dependency, a
regenerated client - may exceed 1,000 changed lines. Bypass **only the commit
guard** for that commit:

```bash
ALLOW_LARGE_COMMIT=1 git commit -m "chore: import legacy product fixtures"
```

The guard prints a warning and records what was allowed. Prefer to split first:
several small commits are easier to review, revert, and bisect than one large
one.

The file cap has no environment bypass. If an oversized file is unavoidable,
get a reviewer's agreement and use `git commit --no-verify`.

## Splitting an oversized file

Do not clamp a file by moving arbitrary chunks around. Turn it into a directory
named after the original module, with one file per cohesive responsibility:

```text
app/services/api/unified.ts  ->  app/services/api/unified/
                                  index.ts        # re-exports the public API
                                  products.ts
                                  orders.ts
```

Guidelines:

* Keep `index.ts` (or `index.tsx`) as the public surface: re-export the names
  that components and tests import so callers do not change.
* Give each sub-module a single reason to exist (one workflow, one resource,
  one concern), not an arbitrary line budget.
* For App Router pages, keep `page.tsx` as a thin route entry and move the
  pieces into `_components/` next to it.
* Update every import and run `yarn type-check` plus the relevant tests after
  each split, not only at the end.

## CI

`.github/workflows/nextjs.yml` runs `node scripts/check-code-sizes.mjs --all`
before the type check.
