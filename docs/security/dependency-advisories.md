# Dependency advisories and accepted risk

Last reviewed: 2026-12-16 (dependency audit findings vuln-0013 and vuln-0014, EasyMarket frontend).

Each entry records an advisory that cannot yet be remediated by an upgrade because no fixed
release is published. An entry documents why the vulnerable code is not reachable here, the
controls that keep it that way, and the exact trigger for revisiting it. When an upgrade becomes
available, remove the entry and update `package.json`/`yarn.lock` in the same change.

## axios - CVE-2026-151520 (Fetch adapter `maxContentLength` bypass, DoS)

**Status:** Accepted risk - no fixed release published.

| Field | Value |
| --- | --- |
| Package | `axios` |
| Installed | `1.22.0` (`package.json`: `"axios": "^1.22.0"`; `yarn.lock`: `axios@^1.22.0` -> `1.22.0`) |
| Affected range | `>= 1.16.0 <= 1.22.0` |
| CVE / GHSA | `CVE-2026-151520` / `GHSA-5gxj-9r28-x6r4` (CWE-178) |
| Advisory CVSS | 5.3 (`AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:L`) |
| Fix commit | `e5540dcafe423909527c0af097fb6ae7f68c08f3` |
| Candidate fixed version | None published as of 2026-12-16 (npm latest is `1.22.0`). The candidate is the first release `> 1.22.0` that contains the fix commit - verify it before upgrading. |

**Exposure analysis**

- `adapter: 'fetch'` is not configured anywhere in the codebase. `apiClient` is created with only
  `baseURL` and JSON headers (`app/services/api-client.ts:110-116`); the refresh request sets only
  headers and a 10 s timeout (`app/services/api-client.ts:203-210`). The only `adapter` assignments
  are test mocks in `app/services/api/__tests__/auth.test.ts`.
- axios's default adapter order is `['xhr', 'http', 'fetch']`, so browsers use XHR and Node uses the
  HTTP adapter; the Fetch adapter is selected only when explicitly configured or when XHR/HTTP are
  unavailable.
- `maxContentLength` is not configured anywhere, so the vulnerable check is not on any request path
  today.
- All requests are relative to the fixed `NEXT_PUBLIC_API_BASE_URL`; no attacker-controlled absolute
  or `data:` URL is passed to axios.

**Compensating controls**

- Do not set `adapter: 'fetch'` (or `fetchOptions`) while on an affected axios version.
- Do not rely on `maxContentLength` with the Fetch adapter on an affected version; if a size limit is
  added, keep the HTTP/XHR adapter. Existing limits, if any are introduced, must not be removed.
- Keep every axios URL rooted at the trusted API base URL; never pass user-supplied absolute or
  `data:` URLs.
- Keep request timeouts (the refresh request uses 10 s) in place.

**Upgrade trigger and check**

Upgrade when an axios release `> 1.22.0` contains fix commit `e5540dc...` (check its changelog or the
`lib/adapters/fetch.js` diff):

```sh
npm view axios version            # or: yarn info axios versions --json
yarn upgrade axios@<fixed-version>
yarn type-check && yarn lint && yarn test && yarn build
```

Re-check the guard with:

```sh
grep -rn "adapter" app lib --include='*.ts' --include='*.tsx' | grep -v __tests__
```

## braces - CVE-2026-93687 (stack exhaustion via nested brace patterns; GHSA withdrawn)

**Status:** Accepted risk - no fixed release published; the GitHub advisory was withdrawn as not
practically exploitable.

| Field | Value |
| --- | --- |
| Package | `braces` (transitive, build/dev tooling only) |
| Installed | `3.0.3` (`yarn.lock`: `braces@^3.0.3, braces@~3.0.2` -> `3.0.3`) |
| Introduced by | `tailwindcss@3.4.19 > micromatch@4.0.8 > braces@3.0.3`; also `tailwindcss@3.4.19 > chokidar@3.6.0 > braces@3.0.3`; `eslint-config-next@15.5.31 > @next/eslint-plugin-next@15.5.31 > fast-glob@3.3.3 > micromatch@4.0.8 > braces@3.0.3` |
| Affected range | `<= 3.0.3` |
| CVE / GHSA | `CVE-2026-93687` / `GHSA-vfj7-8cjw-p6xm` (withdrawn 2026-10-23), CWE-674 |
| Advisory CVSS | 7.5 (advisory score; the GHSA was withdrawn) |
| Candidate fixed version | None published as of 2026-12-16 (npm latest is `3.0.3`). |

**Exposure analysis**

- `braces` is not a runtime dependency of the shipped Next.js app; it is pulled in only by
  Tailwind/ESLint build tooling. The Next.js runtime uses its own compiled matcher
  (`node_modules/next/dist/compiled/micromatch`), not this package.
- No source file imports `braces`, `micromatch` or `chokidar` (checked `app/`, `lib/`,
  `next.config.js`, `tailwind.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`).
- The only patterns reaching these libraries are static repository globs, e.g. the
  `tailwind.config.ts` content list (`./app/**/*.{js,ts,jsx,tsx,mdx}`, ...), and static ESLint config
  resolution. No attacker-controlled glob or brace pattern is passed at build or runtime.

**Compensating controls**

- Keep glob/brace inputs static and repository-owned; never pass request data, query parameters or
  user input to glob matchers.
- Production deployment does not run Tailwind or ESLint, so the vulnerable parser is not exercised
  in serving.

**Upgrade trigger and check**

Upgrade when `braces > 3.0.3` is published (or when a patched `micromatch`/`chokidar`/`tailwindcss`
resolution becomes available). Resolution path: add a `resolutions` entry for `braces` (or upgrade
`tailwindcss`/`eslint-config-next`), then reinstall and re-audit:

```sh
npm view braces version           # or: yarn info braces versions --json
yarn install
yarn audit
yarn type-check && yarn lint && yarn test && yarn build
```

## Verification (2026-12-16)

- `yarn type-check` - pass
- `yarn lint` - pass
- `yarn test` - pass (31 files, 218 tests)
- `yarn build` - compiles, but prerendering `/payment` fails with a pre-existing
  `buttonVariants() ... from the server` error, unrelated to this dependency scope (the first run also
  hit transient Google Fonts timeouts)
- `adapter: 'fetch'` guard - no production configuration found; nothing removed, no size limits changed
