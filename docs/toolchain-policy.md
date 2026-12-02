# Toolchain policy

This document records the development runtime and package-version policy.

## Runtime and package manager

- Node.js: 26.13.1 (Node 26 line; pinned in `.node-version` and `.nvmrc`)
- pnpm: 12.21.0 (pinned in `package.json` via `packageManager`)
- Node engine range: `>=26.13.1 <27`

## Framework and CSS

- Astro: keep the repository's current 7.4.13 version while validating the toolchain.
- Tailwind CSS and `@tailwindcss/vite`: both pinned to 4.3.5.

## TypeScript policy

- TypeScript: prefer the newest stable version compatible with the target server. The current pinned version is `7.1.0-beta`, recorded as an approved server/toolchain exception.
- `@astrojs/ts-content-mapper`: `0.2.0`.
- TypeScript 6.x is prohibited.
- `@astrojs/check` is intentionally removed.
- `check` runs `astro sync && tsc --noEmit --runExternalCode`.
- `typecheck` runs `tsc --noEmit --runExternalCode`.
- `.astro` files are type-checked by `tsc` through the Astro content mapper.
- ESLint remains JavaScript-only because `typescript-eslint` rejects TypeScript 7.
- Do not add package aliases that install multiple TypeScript compiler majors.

## Validation requirement

After dependency installation on Node 26.13.1 with pnpm 12.21.0, run `check`, `typecheck`, `lint`, `test`, and `build` locally.
