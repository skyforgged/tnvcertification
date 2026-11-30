# Design: clarify published service content in the certification scheme catalog

## Intent and why

`src/data/certification-schemes.ts` marks all 12 candidate schemes `status: "planned"`, yet all 12 already have published Indonesian and English service pages. `docs/service-block-h2-recap.md` currently calls out only six such schemes. A reader cannot tell whether `planned` means "not approved by the company" or "no page exists". The catalog should state both facts separately without asserting unverified editions or authorization.

## Goals

- Keep `status` as internal approval/authorization readiness; leave all 12 as `planned`.
- Add an explicit editorial publication state plus the stable service entry ids behind it.
- Enforce the two concepts in validation, tests, and documentation so they cannot drift.

## Non-goals / anti-goals

- Do not set `status: "active"` or fill `edition` without verified publisher and authorization evidence.
- Do not change public page copy, routes, or structured data.
- Do not claim certification accreditation or service authorization.

## Constraints

- `SCHEME-004` rejects an `active` scheme with no verified `edition`.
- `docs/service-taxonomy-design.md` §9 defines this catalog as planning data only.
- AGENTS.md forbids public authorization claims and internal-status copy in content entries.
- All 12 schemes have published ID/EN service entries: 9001 (2, 9), 14001 (3, 4), 45001 (6, 10), IEC 27001 (7, 12), IEC 20000-1 (24, 25), 22000 (14, 15), 50001 (8, 11), 37001 (18, 19), 22301 (20, 21), 13485 (22, 23), IEC 27701 (26, 27), IEC 42001 (28, 29).

## Approaches considered

1. **Add `serviceContent` + `serviceIds` (chosen).** Preserves the meaning of `status`, records publication explicitly, and lets validation keep the two consistent. Trade-off: edits the catalog, validator, tests, and two docs.
2. **Flip to `active` and derive editions from page titles.** Shorter diff, but asserts unverified editions and approved services; rejected because it contradicts taxonomy §9 and content policy.
3. **Replace `status` with `approvalStatus` and `contentStatus`.** Slightly cleaner naming, larger mechanical churn for the same result; rejected.

## Design (chosen)

- Extend `CertificationScheme` with `serviceContent: "published" | "planned"` and `serviceIds: readonly number[]`.
- Set all 12 entries to `serviceContent: "published"` with their ID/EN pair from the constraint list; keep `status: "planned"` and `edition: null`.
- Rewrite `pendingVerification` so it no longer says "before publication" while pages are published; state that informational content is published and edition/authorization must be verified before claiming an approved offering.
- Extend `validateCertificationSchemes`: `SCHEME-005` rejects an unknown `serviceContent`; `SCHEME-006` requires published entries to have at least two unique positive service ids and planned entries to have none. Keep `SCHEME-001`–`004`.
- Update `tests/certification-scheme-validation.test.mjs`, `docs/service-block-h2-recap.md` (all 12, not six), and `docs/service-taxonomy-design.md` §9.
- Deliver as a follow-up commit on `fix-csms-publication`; pushing updates PR #70. Rerun the full gate and overwrite `docs/build-report.txt` with the final evidence.

## Left to the builder

Mechanical edits, fresh gate verification, commit, push, and PR verification. No open design decisions.
