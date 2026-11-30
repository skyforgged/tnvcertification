# Clarify published service content in the certification scheme catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `src/data/certification-schemes.ts` state scheme-approval status and editorial publication status separately, so `planned` no longer contradicts already-published service pages.

**Architecture:** Keep `status` as approval/authorization readiness and `edition` as `null`; add `serviceContent` plus stable service ids to every scheme; enforce consistency in the existing validator; align tests and docs. No public page, route, or SEO output changes.

**Tech Stack:** TypeScript data module, Node `node:test` + `tsx`, existing Astro content-validation build gate, Markdown docs.

**Spec:** `docs/superpowers/specs/2026-11-30-certification-scheme-service-content-design.md`

## Global Constraints

- `status` stays `"planned"` and `edition` stays `null` for all 12 schemes; do not add verified editions or set `active`.
- Published service id pairs are exact: 9001 (2, 9), 14001 (3, 4), 45001 (6, 10), IEC 27001 (7, 12), IEC 20000-1 (24, 25), 22000 (14, 15), 50001 (8, 11), 37001 (18, 19), 22301 (20, 21), 13485 (22, 23), IEC 27701 (26, 27), IEC 42001 (28, 29).
- `SCHEME-001` through `SCHEME-004` keep their current meanings and must keep passing.
- Run all commands from `/www/wwwroot/tnvcertification` with `export PATH=/tmp/opencode/bin:$PATH`; use `bash /tmp/opencode/run-gates.sh` for full verification.
- Do not touch `docs/reviews/`, `public/tnv-system-cert.svg`, public content entries, routes, or structured data.
- Deliver on branch `fix-csms-publication`; pushing updates open PR #70 against `upstream/main`.

## Review Focus

- A planned scheme with published pages: must read as "approval pending, informational pages live" — pinned by the catalog assertion for all 12 schemes in Task 1.
- `verificationNote` saying "before publication" while pages are live: must be removed — pinned by the regex assertion in Task 1.
- An unknown `serviceContent` value slipping through: must fail validation — pinned by SCHEME-005 test in Task 1.
- Published content with missing, duplicate, or non-positive service ids: must fail validation — pinned by SCHEME-006 tests in Task 1.
- Docs still claiming only six schemes are affected: must say all 12 — pinned by text review in Task 2 and by the full gate.

---

### Task 1: Catalog field and validator rules

**Files:**
- Modify: `src/data/certification-schemes.ts`
- Modify: `src/lib/certification-scheme-validation.ts`
- Test: `tests/certification-scheme-validation.test.mjs`

**Interfaces:**
- Consumes: existing `CertificationScheme`, `certificationSchemes`, `validateCertificationSchemes(schemes, categorySlugs)`.
- Produces: `CertificationScheme.serviceContent: "published" | "planned"`, `CertificationScheme.serviceIds: readonly number[]`; validator diagnostics with rules `SCHEME-005` and `SCHEME-006`.

- [ ] **Step 1: Write failing tests**

In `tests/certification-scheme-validation.test.mjs`, replace the first test with one named `catalog separates planned approval from published service content` that asserts: `certificationSchemes.length === 12`; every scheme has `status === "planned"`, `edition === null`, `serviceContent === "published"`, and `serviceIds` equal to the exact pair from Global Constraints for that `id`; every `verificationNote` does not match `/before publication/i`; and `validateCertificationSchemes(certificationSchemes, categorySlugs)` is empty. Add `rejects unknown service content state` asserting a scheme with `serviceContent: "live"` yields `SCHEME-005`. Add `requires a unique bilingual id pair for published content` asserting `SCHEME-006` for `serviceIds: []`, `[2, 2]`, `[2, 0]`, and asserting that `serviceContent: "planned"` with `serviceIds: [2, 9]` also yields `SCHEME-006`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --import tsx --test tests/certification-scheme-validation.test.mjs`
Expected: FAIL because `serviceContent` and `serviceIds` are undefined and rules SCHEME-005/006 do not exist.

- [ ] **Step 3: Implement the field and rules**

In `src/data/certification-schemes.ts`, add the two fields to `CertificationScheme`, add documented pairs to all 12 records, and replace `pendingVerification` with text stating that informational content is published and edition, official title, transition rules, and TNCV authorization must be verified before claiming an approved offering. In `src/lib/certification-scheme-validation.ts`, add `SCHEME-005` for an invalid `serviceContent` value and `SCHEME-006` for published entries without at least two unique positive ids or planned entries with any ids. Do not alter existing rules.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --import tsx --test tests/certification-scheme-validation.test.mjs`
Expected: PASS with all catalog and validator tests green.

- [ ] **Step 5: Commit**

```bash
git add src/data/certification-schemes.ts src/lib/certification-scheme-validation.ts tests/certification-scheme-validation.test.mjs
git commit -m "fix(schemes): separate planned approval from published service content"
```

### Task 2: Documentation alignment, full verification, delivery

**Files:**
- Modify: `docs/service-block-h2-recap.md`
- Modify: `docs/service-taxonomy-design.md`
- Modify: `docs/build-report.txt`
- Add: `docs/superpowers/specs/2026-11-30-certification-scheme-service-content-design.md` (already written), `docs/superpowers/plans/2026-11-30-certification-scheme-service-content.md` (this plan)

**Interfaces:**
- Consumes: Task 1 fields and validator rules.
- Produces: docs consistent with the catalog; updated build report; PR #70 head updated.

- [ ] **Step 1: Align recap and taxonomy docs**

In `docs/service-block-h2-recap.md`, replace the two passages naming six planned schemes with all 12 schemes and explain `status: planned` (approval pending) versus `serviceContent: published` (informational pages live). In `docs/service-taxonomy-design.md` §9, add the same distinction and the two new fields; do not change the planning-only conclusion.

- [ ] **Step 2: Run the full gate**

Run: `export PATH=/tmp/opencode/bin:$PATH && bash /tmp/opencode/run-gates.sh`
Expected: `ALL_GATES_OK`, every gate exit 0; record the actual test pass count and built page count from `/tmp/opencode/gates-test.log` and `/tmp/opencode/gates-build.log`.

- [ ] **Step 3: Overwrite the build report**

Write `docs/build-report.txt` fresh with the combined final state of PR #70 (CSMS publication plus this catalog clarification), the exact counts from Step 2, the `git diff --check` result, and the note that GitHub CI is not claimed.

- [ ] **Step 4: Commit and push**

```bash
git add docs/service-block-h2-recap.md docs/service-taxonomy-design.md docs/build-report.txt docs/superpowers
git commit -m "docs: align scheme catalog notes with published service content"
git push origin fix-csms-publication
```

- [ ] **Step 5: Verify delivery**

Run `git status --short`, `git rev-parse --short HEAD`, and `git ls-remote --heads origin fix-csms-publication`. Then check the PR head via `curl -sS -H "Authorization: Bearer $token" -H "Accept: application/vnd.github+json" https://api.github.com/repos/tnvcertification/tnvcertification/pulls/70` and confirm `head.ref === "fix-csms-publication"` and `head.sha` matches the local commit. Expected: only `docs/reviews/` and `public/tnv-system-cert.svg` remain untracked.
