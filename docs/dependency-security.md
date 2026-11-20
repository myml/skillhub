# Dependency Security Policy

This document records how SkillHub handles third-party dependency vulnerabilities,
the current upgrade state produced by the 2026-11 intake scan, and the one
remaining accepted risk.

Scope: the frontend workspace (`web/`, pnpm) and the docs site (`docs/skillhub/`,
npm). The Java backend dependencies are tracked in
[`THIRD-PARTY-NOTICES.md`](../THIRD-PARTY-NOTICES.md).

## Policy

1. **Every transitive dependency that has a published fix must be forced onto a
   fixed version.** Because most vulnerable packages are transitive, the pins
   live in `web/pnpm-workspace.yaml` under `overrides:` rather than in
   `web/package.json` (pnpm ≥ 10 ignores the legacy `pnpm.overrides` field).
2. **Overrides are pinned to exact versions, not ranges.** A range would let a
   future `pnpm install` drift back onto an affected release.
3. **Build-time only packages still get fixed.** Vulnerabilities in
   `vite`/`vitest`/`postcss`/`@babel/core` tooling are not shipped to users, but
   they are reachable by anyone running the dev server (`make dev-web`) and they
   keep showing up in intake scans, so they are treated the same as runtime
   issues.
4. **No dependency is added or removed** as part of a security refresh; only
   versions move.

## Current state (intake scan 2026-11-18 → fixed)

pnpm toolchain is pinned via `packageManager` in `web/package.json`, and CI
(`.github/workflows/pr-tests.yml`, `pr-e2e.yml`) uses the matching pnpm major.
A pnpm older than 10 cannot parse `allowBuilds`/`overrides` in
`pnpm-workspace.yaml` and fails `make web-install-ci`, so the version is not
optional.

| Package | Was | Now | Where fixed |
|---|---|---|---|
| brace-expansion | 1.1.12 / 2.0.2 | 1.1.22 / 2.1.8 | override |
| postcss | 8.5.8 / 8.5.9 | 8.5.33 | devDependency + override |
| postcss-selector-parser | 6.1.2 | 6.1.6 | override |
| baseline-browser-mapping | 2.10.0 | 2.11.39 | override |
| vitest / @vitest/mocker | 3.2.4 | 4.1.12 | devDependency |
| browserslist | 4.28.1 | 4.29.6 | override |
| nanoid | 3.3.11 | 3.3.20 | override |
| vite | 6.4.1 / 6.4.2 | 6.4.6 | devDependency |
| vite (docs site) | 5.4.21 | 6.4.6 | npm `overrides` in `docs/skillhub/package.json` |
| source-map-js | 1.2.1 | 1.2.4 | override |
| seroval | 1.5.1 | 1.5.6 | override |
| js-yaml | 4.1.1 | 4.3.2 | override |
| picomatch | 4.0.3 / 2.3.1 | 4.0.7 / 2.3.2 | override |
| flatted | 3.4.1 | 3.4.4 | override |
| @babel/core | 7.29.0 | 7.29.13 | override |

`@vitest/mocker` now floats with `vitest` (same version by construction). The
scan also reported `vite 6.4.2` and `postcss 8.5.9`, which never existed in the
lockfile — they were produced by resolving `package.json` ranges against the
registry instead of reading `pnpm-lock.yaml`; the override pins make that class
of false positive impossible to act on.

### seroval / isbot (production dependency graph)

`seroval` and `isbot` are runtime dependencies of `@tanstack/react-router`. They
are **not** reachable in the shipped bundle today: the app is a client-rendered
SPA (`web/src/app/router.tsx` uses the client `createRouter`, `web/index.html`
boots `src/bootstrap.ts`, no SSR entry), and the TanStack SSR serializers that
import them are tree-shaken out. They are still pinned to fixed versions so that
adding SSR later does not silently re-introduce the vuln.

## Accepted risk: braces 3.0.3

`CVE-2026-93687` (uncontrolled recursion / stack overflow in the brace-pattern
AST walker) affects `braces` ≤ 3.0.3, and **3.0.3 is the latest release** — there
is no fixed version to upgrade to, so no override is possible.

Rationale for accepting:

- `braces` is pulled in only by `chokidar@3` (used by `tailwindcss`'s watcher)
  and `micromatch@4` (glob matching in eslint / build tooling). Both are
  **devDependencies**; nothing in the shipped `web/dist` bundle references them.
- Exploitation requires passing an attacker-controlled, deeply nested brace
  pattern into the glob engine. In this project the patterns are static strings
  from `tailwind.config.ts` and eslint config, so there is no untrusted input
  path.
- Triggering it aborts a build/dev-server process; it grants no code execution
  and no data access.

Re-evaluate when upstream publishes `braces@3.0.4+` (or when
`chokidar`/`micromatch` drop the dependency): then add an override here and
delete this section.

## Re-scanning

The intake scanner resolves the vulnerable versions from the lockfiles, so a
re-scan only needs the repo as-is:

```bash
# frontend: confirm the pinned versions really resolved
pnpm -C web install --frozen-lockfile
node -e "const l=require('fs').readFileSync('web/pnpm-lock.yaml','utf8');
  for (const p of ['braces','vite','postcss','seroval','js-yaml','nanoid'])
    console.log(p, [...l.matchAll(new RegExp('^  '+p.replace('/','\\\\/')+'@([0-9][^:\\\\s(]*)','gm'))]
      .map(m=>m[1]).filter((v,i,a)=>a.indexOf(v)===i).join(', '))"

# docs site
npm --prefix docs/skillhub ci && npm --prefix docs/skillhub run build
```

Verification gates used for this refresh: `pnpm -C web lint`,
`pnpm -C web typecheck`, `pnpm -C web test` (565 tests), `pnpm -C web build`,
`npm --prefix docs/skillhub run build`.
