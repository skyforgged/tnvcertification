# AGENTS.md

## Project mission
Build and maintain the PT. Inti Prima Sertifikasi website as a polished, content-driven, accessible, SEO-conscious Astro site. Avoid generic AI-generated design patterns and unnecessary complexity.

## Work rules
- Read relevant existing code and documentation before changing it. Follow the established patterns unless there is a concrete reason to improve them.
- Check write access to the upstream repository before starting work. If upstream write access is available, create new content and make content changes directly on `tnvcertification/tnvcertification` `main`, validate, and push `main`; do not create a pull request for content creation or content changes made directly in upstream. If upstream write access is unavailable, create a branch from the latest `upstream/main` in the fork, push that branch to `origin`, and open the pull request from the fork against upstream `main`.
- Keep changes focused. Do not rewrite unrelated files, introduce speculative abstractions, or add dependencies without a clear need.
- Report what changed, validation performed, and any validation that could not be run. Never claim tests/builds succeeded without actually running them.
- Before merge, release validation, push, or merged-branch deletion work, read `docs/agent-operational-memory.md`.

### Main-first branch policy

- All feature implementation, content editing, fixes, validation, and commits must be performed on the local `main` branch.
- Do not develop or edit files while checked out to a feature branch in the fork.
- Local branches may be created only as a backup snapshot of `main` or as a temporary branch prepared for a pull request to upstream.
- When upstream is not writable, finish and validate the work on local `main` first. Then create or push a branch from that validated `main` commit to the fork and open the pull request against upstream `main`.
- Never treat a fork feature branch as the working source of truth. Local `main` remains the canonical working branch.

### Fork-to-upstream pull request workflow (only when upstream is not writable)

- `origin` is the fork (`skyforgged/tnvcertification`); `upstream` is `tnvcertification/tnvcertification`. Verify repository permissions and remotes before deciding whether this workflow applies.
- If upstream is writable, follow the upstream `main` workflow instead: update `main`, validate, and push directly to upstream. Do not open a fork PR for that work.
- Before preparing a pull-request branch, fetch both remotes and verify that local `main` is based on the latest appropriate upstream commit. Do not switch development work to the PR branch:
  ```bash
  git fetch upstream origin
  git switch main
  git branch backup/<short-name> main
  ```
- After implementation and validation on `main`, push a PR branch pointing at the validated `main` commit:
  ```bash
  git push origin main:feat/<short-name>
  ```
- Open the PR in the upstream repository with the fork branch as the head:
  - repository: `tnvcertification/tnvcertification`
  - base: `main`
  - head: `skyforgged:feat/<short-name>`
  - The PR must be created in upstream; a branch or PR within the fork is not the upstream contribution.
- If the GitHub connector rejects cross-fork creation with a collaborator error, use the GitHub REST pull-request endpoint with the same `head` value (`skyforgged:feat/<short-name>`) and a secure PAT; do not change the target repository to the fork.
- After opening the PR, verify its `head.label`, `base.label`, URL, and CI status before reporting completion.
- After the upstream maintainer has merged the PR, fetch `upstream/main`, fast-forward or merge local `main` to that upstream commit, verify the merged commit, then delete the temporary branch from both the fork and the local repository. Do not delete the branch before confirming that the PR state is `merged` and that the upstream `main` contains the change.

### Content date uniqueness

- Every content entry's `pubDate` and `updatedDate` must be explicit UTC timestamps with second precision, using the `Z` suffix (for example, `2026-12-19T00:10:01Z`).
- `pubDate` values must be unique across the repository, and `updatedDate` values must also be unique across the repository; no two entries may share the same timestamp at UTC-second precision.
- For each entry, `updatedDate` must be later than `pubDate`. Run the repository content-date audit before commit and treat duplicate or equal timestamps as a blocking error.

## Source of truth and content
- Treat `site.ts` as the single source of truth (SSOT) for company identity, contact details, addresses, shared site settings, and other company-wide information.
- Do not hardcode company/site-wide information in components, pages, layouts, navigation, footer, SEO metadata, CTAs, or contact sections. Read it from the central configuration.
- Content belongs in validated content collections, not duplicated in presentation code.
- Use stable canonical identifiers/relationships; do not infer relationships from labels, categories, or similar-looking slugs.
- Keep Service, Training, Schedule, Article, and Category as distinct content entities. A schedule must reference its training; service association is optional and explicit.

## Page content source of truth (development mode)

This combined pattern is still in development and is not a final architecture decision. It borrows the markdown-page approach from the reference project while keeping the existing routes, navigation, validation, and `site.ts` SSOT intact.

- Editorial copy for the main page surfaces (`home`, `services`, `csms`, `about-us`, `trainings`, `schedules`, `articles`) lives in `src/content/pages/*.md`; `.astro` files must not own editorial page copy.
- Astro routes only resolve the entry, pass dynamic data (services, trainings, schedules, articles) into blocks, and choose layout/presentation. Dynamic records stay in their own collections; do not duplicate them into page frontmatter.
- `site.ts` remains the single source of truth for company identity, contact details, navigation, and shared settings. Page frontmatter must not duplicate those values; components read them from `site.ts`.
- `src/data/pages.ts` exports the shared selectors and `routeOwnedPageSlugs`; dedicated routes own their slugs and the generic `[slug].astro` must skip them.
- Blocks are discriminated and typed: `hero`, `link-grid`, `listing`, `contact`, plus the existing `content-section`, `faq`, `howto`, and `cta`. See `docs/components-blocks-layouts.md`.
- Editorial `.md` entries (pages, services, articles) contain frontmatter blocks only and no Markdown body. A re-added body is rejected at build time and in changed-content preflight by CONTENT-014. Author the H1, intro and featured image as a `hero` block; `/services/` is the canonical example.
- Page entries are no longer ID-only. English entries exist for every main-menu route: `/en/`, `/en/services/`, `/en/csms/`, `/en/about-us/`, `/en/trainings/`, `/en/schedules/`, and `/en/articles/`.

## Editorial purpose and research standard

- Build the website as a genuinely useful source of information, not a service catalogue or a collection of SEO pages.
- Never publish internal conversations, AI instructions, strategy notes, corrections, workflow discussion, or development-process commentary as public content. Keep those in agent or operational documentation.
- Research must be turned into substantive, accurate page content, not left as bare references or links. External sources are research inputs, never competitor backlinks.
- Service pages must aim to be complete information hubs. The required depth, topic coverage, and SEO behaviour are defined in `docs/content-editorial-standards.md`.
- Do not chase rankings through arbitrary length, keyword repetition, or near-identical pages. Prioritise accuracy, relevance, trust, semantic structure, and consistent topical authority.

## Mandatory editorial content rules
- Every publishable content entry must have an introductory paragraph directly after its H1. The intro is exactly one paragraph. For `lang: id`, it begins with the frontmatter title followed by `adalah ...` (for example, `Sertifikasi ISO 9001 adalah ...`). For `lang: en`, it begins with the frontmatter title followed by `is ...`. Do not use generic or repeated intro copy across unrelated pages.
- `metaDescription` is a required, separate SEO field. It must be unique, persuasive, relevant to the page, and must not duplicate the intro or featured-image alt text.
- Every publishable content entry must have exactly one `featuredImage` object. Its `alt` is required, explains the page title using `adalah` for `lang: id` and `is` for `lang: en`, and is shorter and more concise than the intro. Avoid generic alt text and keyword stuffing.
- Additional `images` are optional and do not replace `featuredImage`.
- Enforce required content rules at build time. Invalid content must fail the build with actionable file/field/rule diagnostics; do not treat mandatory rule violations as warnings.
- Enforce semantic heading hierarchy at build time: heading levels must progress without skipping (H1 → H2 → H3 → H4). For example, H1 may be followed by H2, H2 may be followed by H3 or H2, and H3 may be followed by H4, H3, or a higher-level heading. H1 → H3, H2 → H4, and any other downward level jump are invalid and must fail the build. Heading hierarchy must be validated from the content/rendered document structure, not by string matching.

## Business positioning and absolute content restrictions

- The company website represents a certification body / certification service provider. Its public positioning is certification, audit, assessment where formally authorized, and related certification administration only.
- Consultation wording is a single site-wide mode in `site.ts`: `contentPolicy.consultation: "disabled"` or `"enabled"`. A site must not use both consultation and zero-consultation positioning.
- When the mode is `disabled`, the `konsult`/`consult` word family is prohibited in headings, paragraphs, FAQs, metadata, image alt text, CTA labels, navigation, forms, service pages, training pages, schedule pages, structured data, and reusable component copy.
- When the mode is `enabled`, zero-consultation claims such as “tanpa konsultasi” or “no consulting” are prohibited. The site must describe the consultation offer consistently.
- CTA language must match the active mode and remain accurate to certification, audit, assessment, or administrative activities. Preferred certification wording includes “Ajukan Sertifikasi”, “Informasi Sertifikasi”, and “Hubungi Kami” where appropriate.
- Describe audit and certification activities accurately and independently. Never imply that the certification body implements or advises on the management system it audits.
- Treat the active policy as a build-blocking editorial requirement for both published entries and drafts. Every new or edited content entry must comply before commit.
- **NO INTERNAL SERVICE-STATUS COPY: internal development-status, service-availability, and self-audited authorization disclaimers are prohibited in every content entry, published or draft.** Describe certification scope, requirements, and audit process in factual public language instead. Validators, tests, plans, and specs must not require, restore, or generate these blocks. Content validation rejects the pattern as a class.

## Stack and conventions
- Astro and Tailwind versions follow the target server. Prefer the newest compatible stable versions and confirm compatibility before upgrades.
- TypeScript follows the target toolchain. Prefer the newest compatible stable version; record any beta exception in `docs/toolchain-policy.md`. Use strict typing.
- Keep exact resolved versions in `package.json` and the lockfile.
- Use Astro Content Collections with Zod schemas for validation.
- Prefer Astro components and typed props; keep dependencies lean.
- Use semantic HTML, accessible labels, keyboard navigation, appropriate heading hierarchy, and responsive behavior.
- Tailwind is the primary styling tool. Use CSS custom properties for design tokens and scoped CSS for distinctive complex visuals when utilities are not the clearest choice.
- Do not introduce Bootstrap, generic UI kits, or heavy client-side frameworks without an explicit architectural decision.

- Native `@astrojs/compiler-binding` is pinned in `pnpm-workspace.yaml`; incident details and re-check steps are in `docs/agent-operational-memory.md`.

## Content architecture
- Keep content, data, validation, presentation, composition, and layout responsibilities separate.
- Use separate, type-specific collection schemas. Use discriminated schemas for blocks; avoid permissive catch-all objects.
- Reusable content blocks can be shared across content types when the data model and editorial purpose match.
- Service, Schedule, and Article may all use FAQ, HowTo, and CTA blocks. These blocks are optional and should not be forced into every page.
- Keep layouts specific to page purpose. Shared components must not flatten meaningful differences between service, schedule, article, training, and corporate pages.
- Structured data (JSON-LD) must accurately reflect supported, visible page content. Never fabricate dates, prices, availability, event times, locations, claims, or relationships for SEO.
- Use actual publication/update metadata for sitemap `lastmod`; never use build or deploy timestamps.

## Service Schema.org markup policy
- Service detail pages (`/services/<slug>/`) use Schema.org `Service` as the primary entity; do not substitute `Product` for professional certification/audit services.
- Generate a JSON-LD graph from validated canonical content and central `site.ts` settings, typically including `Service`, `WebPage`, and `BreadcrumbList`.
- Add `FAQPage` only when valid FAQ entries are actually rendered and supported. FAQ markup is semantically useful but must not promise Google FAQ rich results.
- Add `HowTo` only for genuinely instructional, visible procedures that meet schema requirements; do not automatically map every service process list to HowTo.
- **`WebPage` / `CollectionPage` (`WebPage.hasPart` / `WebPageElement`) is strictly for general non-schema editorial content sections** that do not have their own dedicated Schema.org entity type. Never wrap dedicated Schema.org entities (`Service`, `Course`, `Article`, `Event`, `ItemList`, `FAQPage`, `HowTo`, `DefinedTerm`, `DefinedTermSet`, `BreadcrumbList`, `WebSite`, etc.) as `WebPageElement` or nest/reference them inside `WebPage` / `CollectionPage` (`hasPart`, `mainEntity`, `about`, or `breadcrumb`).
- Emit dedicated Schema.org entities (`Service`, `Course`, `Article`, `Event`, `ItemList`, `FAQPage`, `HowTo`, `DefinedTerm`, `DefinedTermSet`, `BreadcrumbList`, `WebSite`, and `content-section` blocks with `schema: "ItemList"`) as independent top-level entities in `@graph` across every page type (home, services, trainings, schedules, articles, and general pages), so Schema Markup Validator and AI/search parsers read them directly at top level without unfolding `WebPage`. Keep a single top-level `"@context": "https://schema.org"` on the JSON-LD document with no duplicate nested `"@context"` inside `@graph` nodes.
- On schedule archive and schedule collection pages (`/schedules/`, `/schedules/page/N/`, `/en/schedules/`, `/en/schedules/page/N/`, and program schedule hub/annual calendar pages), emit `Event`, `Course`, `ItemList`, `DefinedTermSet`, and `BreadcrumbList` as independent top-level entities in `@graph` without an `ItemList` wrapper around `Event`s and without dangling `about` stubs.
- When emitting a page-level `DefinedTerm` (from the page's H1 title and definitional intro paragraph, for example on training and article detail pages), emit it as an independent top-level entity in `@graph` with `@id` (`canonical#defined-term`), `name`, `description`, and `url`. Omit `inDefinedTermSet` unless that `DefinedTermSet` is also defined on the same page (to avoid empty `DefinedTermSet` stubs in Schema Markup Validator).
- `Service` fields should use factual data: `@id` (canonical URL + `#service`), `name`, `description`, `url`, `image` (featured image), `serviceType`, `category` when present, `provider` referencing canonical Organization `@id`, and `areaServed` only when supported by configuration/content.
- Define the canonical `Organization` entity once from the central `site.ts` SSOT; reference it by `@id` instead of duplicating company identity on service pages.
- Service index may use `CollectionPage`, `ItemList`, and `BreadcrumbList`; training may use `Course` when appropriate; schedules may use `Event` only for real event records with accurate details; articles may use `Article`/`BlogPosting`. Do not emit schemas mechanically.
- Structured data must mirror visible content and omit unsupported optional fields. Validate JSON-LD output.

## UI and design quality
- Prioritize intentional typography, spacing, composition, visual hierarchy, and brand credibility.
- Avoid template-like hero layouts, excessive cards, gradients/glows, gratuitous icons, repeated rounded boxes, and overlong utility-class chains.
- Design responsively, but preserve the intended composition across breakpoints rather than merely stacking everything.
- Use imagery only where it adds meaning; ensure alt text is useful and not redundant.
- Ensure interactive elements have clear affordances, focus states, and adequate contrast.
- Visual direction: use a lively but corporate palette. Distinguish consecutive content sections with intentional background-surface variation—brand blue, deep navy, mint, warm cream, soft coral/orange, and clean white—while keeping text contrast accessible. Use one dominant surface color per section, restrained accents, consistent spacing, and clear typography. The page should feel energetic and welcoming without looking playful, noisy, or like a generic SaaS landing page.
- Preserve a professional, credible, energetic, modern, and human brand feel. Avoid generic SaaS/AI landing-page styling, excessive cards, gradients/glows, and decorative color noise.

## Validation and delivery
- Before committing, inspect the diff and check for accidental unrelated changes.
- Run available checks (typecheck, lint, build, tests) that are relevant and present in the repository; do not invent scripts.
- Summarize the work and provide the commit hash after a successful commit.
- If requirements conflict or the existing architecture is unclear, inspect first and ask only the necessary clarifying question.

## Article discovery and contextual article sections
- Homepage (`/`): render an **Artikel Terbaru** section before the footer, showing the first 3 published/valid articles after sorting by `updatedDate DESC` (global ranks 1–3).
- Service index (`/services/`): render an **Artikel Terbaru** section showing global ranks 4–6 from the same sorted article list. Do not repeat ranks 1–3 shown on the homepage.
- Service detail (`/services/<slug>`): render an **Artikel Terkait** section filtered to articles whose explicit `serviceId` matches the canonical ID of the current service. Sort matching articles by `updatedDate DESC`. Do not infer associations from categories, titles, or slugs.
- Only published, valid articles are eligible for these sections; draft/invalid articles must never appear. When `updatedDate` is missing, use `pubDate` as a documented sort fallback. For deterministic ordering when timestamps match, sort by `pubDate DESC`, then stable article ID/slug ascending.
- Keep these article selection rules in shared data/query logic rather than duplicating sort/filter logic in page components. Homepage and service-index article lists must use the same sorted result so their rank windows remain consistent.
- The number of articles in the service-detail related section is a presentation/configuration choice; do not assume an arbitrary limit unless explicitly set.

## Article archive listing and pagination
- The `/articles/` archive page displays published, valid articles as article cards in a responsive grid: 3 columns on desktop, 2 on tablet, and 1 on mobile.
- Use a page size of 9 articles (3×3 grid) per page.
- Cards use the article's single `featuredImage`, category when available, title, intro/excerpt, updated date, and a clear link to the article. Keep card markup semantic and links keyboard-accessible.
- Use the same canonical published-article dataset and ordering as the homepage and service index: effective update date descending (`updatedDate`, falling back to `pubDate`), then `pubDate DESC`, then stable ID/slug ascending.
- Pagination is generated dynamically from the number of eligible published articles. Do not emit empty or out-of-range pages. First page canonical URL is `/articles/`; subsequent pages use `/articles/page/2/`, `/articles/page/3/`, etc.
- Pagination links must be crawlable HTML anchors (Previous, page numbers, Next), with the current page clearly indicated and appropriately marked for assistive technology. Disable/omit Previous on the first page and Next on the last page. Provide correct page-specific metadata/canonical handling; do not canonicalize every page to the archive root.
- The grid must adapt to screen sizes without forcing three columns on narrow viewports.

## Tool optimasi gambar di server ini

- CLI `imagemin` dan `sharp` tersedia untuk user `aapanel` di `/home/aapanel/.local/bin/` dan dapat dipakai dari repo ini. Periksa dengan `command -v imagemin` dan `command -v sharp`; gunakan path absolut bila `PATH` sesi tidak memuat direktori tersebut.
- Ikuti skrip, pipeline, dan aturan aset gambar repo ini jika sudah ada. Gunakan CLI bersama untuk pekerjaan optimasi atau konversi gambar yang belum dicakup alur repo.
- Tulis hasil ke path terpisah, periksa ukuran dan tampilan gambar, lalu pilih aset yang akan dipakai. Jangan menimpa gambar sumber tanpa kebutuhan yang jelas.
- Instalasi ini hanya tersedia di server ini. Jika optimasi menjadi bagian dari build atau CI, catat dependensinya di repo agar proses dapat dijalankan di lingkungan lain.
