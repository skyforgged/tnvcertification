# PRD rule reconciliation design

## Intent

Make this repository usable as a general Astro PRD/template. Keep the working
implementation, but remove contradictions between active rules, validators,
content, and toolchain docs.

## Decisions

- Intro and featured-image alt use `<frontmatter title> adalah ...` for `lang: id`
  and `<frontmatter title> is ...` for `lang: en`.
- Editorial entries are frontmatter-only. A Markdown body is a build error
  (`CONTENT-014`).
- Plural route and collection names are canonical: `/services/`, `/trainings/`,
  `/schedules/`, and the matching collection directories.
- Consultation language is a site-wide mode in `site.ts`, not a per-entry
  choice. `disabled` rejects `konsult*`/`consult*`. `enabled` rejects
  zero-consultation claims. A site cannot use both modes.
- Toolchain versions follow the target server. Prefer newest compatible stable
  versions; beta versions are allowed only when the server/toolchain requires
  them and the choice is recorded.
- `CONTENT-015` is reserved for duplicate block ids.

## Approaches

1. Reconcile in place — chosen. Keeps current routes, content, and validators.
   Fixes documents and gates where they disagree.
2. Rebuild a clean template from scratch — rejected. Discards working code and
   creates a second source of truth.
3. Keep historical plans/specs as-is and add an override document — rejected.
   Future agents would still read conflicting instructions.

## Non-goals

- No dependency upgrades. Server constraints decide versions.
- No change to company identity or published editorial intent.
- No new content collections beyond the existing plural model.

## Result

One active rule set. Build-time validation enforces the same rules found in
`AGENTS.md`. Historical docs are marked superseded.
