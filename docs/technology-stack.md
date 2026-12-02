# TNV Certification Technology Stack

## Version policy
- Astro `7.4.13`.
- TypeScript: newest stable version compatible with the target server; current pin is `7.1.0-beta`. No compiler aliases and no TypeScript 6 packages. Strict mode enabled.
- Tailwind CSS and `@tailwindcss/vite`: `4.3.5`.
- Node.js `26.13.1` (`.nvmrc` and `.node-version`); engine range `>=26.13.1 <27`.
- pnpm `12.21.0` via Corepack (`packageManager` in `package.json`).
- Check release notes and compatibility before major upgrades; do not blindly update.
- Lock exact resolved versions in package manifests and lockfile.

## Core
- Astro for framework, routing, static rendering, and components.
- TypeScript for strict typing.
- Tailwind CSS for utility styling.
- Vite is a direct dev dependency because `vite.config.mjs` imports it; Astro manages the rest.
- pnpm for package/dependency management.

## Content
- Astro Content Collections and Zod schemas for validated content.
- Frontmatter-only Markdown for editorial entries; a Markdown body is rejected by `CONTENT-014`.
- MDX only when embedding components in content is justified.
- Indonesian (id) and English (en) localization.

## Design and media
- Tailwind plus CSS custom properties/design tokens.
- Astro scoped CSS for complex custom treatments.
- Astro image tooling for optimization.
- WebP preferred for raster photography; AVIF optionally.
- SVG for logos, icons, and vector diagrams.

## Code quality
- ESLint for linting.
- Prettier for formatting.
- Prettier Tailwind plugin for class ordering.
- `astro sync && tsc --noEmit` for content sync and TypeScript diagnostics; `.astro` templates are not fully type-checked.
- Playwright for focused end-to-end/browser checks.
- Lighthouse for performance, accessibility, SEO, and best-practice auditing.
- Git/GitHub for version control.
- GitHub Actions for CI checks when configured.

## SEO and security
- Semantic HTML and accessibility.
- Accurate Schema.org JSON-LD.
- Sitemap, robots.txt, canonical, hreflang, Open Graph.
- HTTPS, CSP, and security headers where hosting configuration permits.
- Dependency audits and secure environment-variable handling.

## Hosting
- Cloudflare Pages is the proposed static hosting platform.
- GitHub-connected deploys and preview environments where supported.
- Document deployment configuration and environment variables.
- Hosting choice can be reconsidered if requirements change.

## Not included by default
React, Vue, backend frameworks, databases, Docker, GraphQL, state management, large animation libraries, and generic UI kits are excluded unless a clear need emerges.

## Principle
Use the minimum technology required to deliver maximum quality, performance, accessibility, maintainability, and credibility.
