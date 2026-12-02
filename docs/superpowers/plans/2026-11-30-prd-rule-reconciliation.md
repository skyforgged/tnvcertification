# PRD Rule Reconciliation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make docs, validators, content, and toolchain rules agree so this repo can serve as a reusable Astro PRD/template.

**Architecture:** Keep the current Astro implementation. Put site-wide editorial policy in `src/site.ts`, keep validation in `src/lib/content-validation.ts`, and make the build integration pass the active policy into validators. Historical plans and specs become explicitly superseded.

**Tech Stack:** Astro 7, TypeScript, Node test runner, YAML, pnpm scripts.

**Spec:** `docs/superpowers/specs/2026-11-30-prd-rule-reconciliation-design.md`

## Global Constraints

- Indonesian intro: `<frontmatter title> adalah ...`.
- English intro: `<frontmatter title> is ...`.
- Editorial entries contain frontmatter only; Markdown body fails with `CONTENT-014`.
- Plural routes are canonical: `/services/`, `/trainings/`, `/schedules/`.
- Consultation mode is site-wide and singular: `disabled` or `enabled`.
- `CONTENT-015` means duplicate block id.
- Toolchain versions depend on the target server; prefer newest compatible stable versions.

## Review Focus

- `lang: en` entries that still use `adalah` — validator rejects with `CONTENT-003`.
- Draft entries missing optional publication fields — draft exemption remains intact.
- Consultation-enabled sites containing zero-consultation copy — validator rejects with `CONTENT-013`.
- Stale plans/specs read as active rules — every historical doc gets a superseded notice.

---

### Task 1: Reconcile active rule documents

**Files:**
- Modify: `AGENTS.md`
- Modify: `docs/architecture.md`
- Modify: `docs/bilingual-content.md`
- Modify: `docs/content-editorial-standards.md`
- Modify: `docs/service-catalog.md`
- Modify: `docs/toolchain-policy.md`
- Modify: `docs/technology-stack.md`
- Test: `tests/prd-rules-consistency.test.mjs`

**Interfaces:**
- Consumes: design decisions in the spec.
- Produces: one active rule text consumed by later validator tasks.

- [ ] **Step 1: Write failing doc-consistency test**

Create `tests/prd-rules-consistency.test.mjs` asserting:
- `AGENTS.md` contains `lang: en` plus `is`, contains plural `/services/`, and does not contain `/service/`.
- `AGENTS.md` states consultation mode is site-wide and singular.
- `docs/architecture.md` does not contain `Use Markdown body for long-form editorial content`.
- `docs/service-catalog.md` does not contain `Consultation CTA`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/prd-rules-consistency.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Update active rule text**

Apply the design decisions to the files listed above. Mark Node 22 plan/spec and other superseded dated docs with a `Superseded` notice pointing to current active docs.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/prd-rules-consistency.test.mjs`
Expected: PASS.

### Task 2: Add site-wide consultation mode

**Files:**
- Modify: `src/site.ts`
- Modify: `src/lib/content-validation.ts`
- Modify: `src/content-validation.ts`
- Modify: `scripts/validate-changed-content.mjs`
- Test: `tests/content-validation.test.mjs`
- Test: `tests/consultation-mode.test.mjs`

**Interfaces:**
- Consumes: `siteSettings.contentPolicy.consultation`.
- Produces: `validateEntry(entry, options)` where `options.consultationMode` is `disabled | enabled`.

- [ ] **Step 1: Write failing consultation-mode tests**

In `tests/consultation-mode.test.mjs`, assert:
- `disabled` rejects `Konsultasi gratis` with `CONTENT-013`.
- `enabled` accepts `Konsultasi gratis` and rejects `Tidak ada konsultasi` with `CONTENT-013`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --import tsx --test tests/consultation-mode.test.mjs tests/content-validation.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement the mode**

Add `contentPolicy.consultation: "disabled"` to `siteSettings`. Pass the mode from `src/content-validation.ts` and `scripts/validate-changed-content.mjs`. Keep `CONTENT-013` as the rule id for both directions.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --import tsx --test tests/consultation-mode.test.mjs tests/content-validation.test.mjs`
Expected: PASS.

### Task 3: Fix the duplicate rule-code collision

**Files:**
- Modify: `src/lib/block-ids.ts`
- Modify: `tests/block-ids.test.mjs`

**Interfaces:**
- Consumes: none.
- Produces: `CONTENT-014` = body rejection; `CONTENT-015` = duplicate block id.

- [ ] **Step 1: Write failing rule-code test**

Change `tests/block-ids.test.mjs` to expect `CONTENT-015`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --import tsx --test tests/block-ids.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement the rule-code change**

Change the duplicate block id rule to `CONTENT-015`. Do not change `CONTENT-014`.

- [ ] **Step 4: Run focused validation**

Run: `node --import tsx --test tests/block-ids.test.mjs tests/content-validation.test.mjs`
Expected: PASS.

**Ruling:** A separate `CONTENT-016` rule forcing `hero.title === title` and `hero.description === intro` was considered and dropped. It would rewrite 51 published entries and visible H1s, which the user did not request. `CONTENT-008` already checks title relevance and the locale copula in alt text.

### Task 4: Close remaining enforcement gaps

**Files:**
- Modify: `package.json`
- Modify: `src/components/ArticleCard.astro`
- Modify: `src/lib/structured-data.ts`
- Modify: `src/pages/services/index.astro`
- Modify: `src/pages/articles/index.astro`
- Modify: `src/pages/trainings/index.astro`
- Modify: `src/pages/schedules/index.astro`
- Modify: `src/pages/services/[slug].astro`
- Test: `tests/article-card-category.test.mjs`
- Test: `tests/service-structured-data.test.mjs`
- Test: `tests/page-alternates.test.mjs`

**Interfaces:**
- Consumes: `getPageAlternates`, `pageAlternates`, published article category data.
- Produces: build gate for rendered heading hierarchy.

- [ ] **Step 1: Write failing tests**

Assert article cards show category when available, missing `alternates` is absent from Indonesian archive/detail routes, and service index JSON-LD `name`/`description` come from visible hero copy.

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --import tsx --test tests/article-card-category.test.mjs tests/service-structured-data.test.mjs tests/page-alternates.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement UI and metadata fixes**

Add category label to `ArticleCard.astro`, pass visible hero copy into `serviceIndexJsonLd`, and add `alternates` to the Indonesian archive/detail routes listed above.

- [ ] **Step 4: Gate rendered heading audit after build**

Add `postbuild` script running `node scripts/audit-heading-hierarchy.mjs`.

- [ ] **Step 5: Run focused tests**

Run: `node --import tsx --test tests/article-card-category.test.mjs tests/service-structured-data.test.mjs tests/page-alternates.test.mjs`
Expected: PASS.

### Task 5: Enforce status-copy policy

**Files:**
- Modify: `src/lib/content-validation.ts`
- Modify: `src/content-validation.ts`
- Modify: `tests/content-validation.test.mjs`
- Modify: `src/content/pages/0010-halaman-about-us.md`
- Modify: `src/content/pages/0021-halaman-services.md`
- Modify: `src/content/pages/0024-halaman-schedules.md`
- Modify service CTA copy that publishes availability disclaimers

**Interfaces:**
- Consumes: no new config.
- Produces: `CONTENT-017` for internal availability/status copy.

- [ ] **Step 1: Write failing test**

Add a test where a CTA description says `Ketersediaan layanan dan penerimaan permohonan perlu dikonfirmasi`. Assert `CONTENT-017`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --import tsx --test tests/content-validation.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement targeted pattern check**

Reject service-availability and internal-preparation phrases, not generic discussion of standards under development.

- [ ] **Step 4: Rewrite flagged public copy**

Replace flagged copy with factual certification information. Keep standard-development statements intact.

- [ ] **Step 5: Run focused validation**

Run: `pnpm validate:changed HEAD~1 HEAD` and `pnpm test`
Expected: PASS.

### Task 6: Final verification

**Files:** none

- [ ] **Step 1: Run full gate**

Run: `pnpm check && pnpm lint && pnpm test && pnpm build`
Expected: all exit 0.

- [ ] **Step 2: Run audits**

Run: `pnpm audit:seo && pnpm audit:blocks && pnpm audit:page-images && pnpm audit:headings`
Expected: all exit 0.

- [ ] **Step 3: Inspect diff**

Run: `git diff --stat && git diff --check`
Expected: no whitespace errors and no unrelated files.
