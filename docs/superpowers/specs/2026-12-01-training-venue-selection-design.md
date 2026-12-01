# Training venue selection design

Date: 2026-12-01
Status: proposed — awaiting approval

## Intent

`site.ts` currently has one training venue: `IPSI Training Center`, whose postal address reuses the organization's registered office (WTC 3, Jakarta Selatan 12920). The user supplied a second physical location and wants individual training schedules to be able to choose between the two venues. A third name, `IPSI Training Center 2`, must be stored with the new address in the same central configuration.

## Goals

- Keep both venue records in `site.ts` as the single source of truth.
- Give each venue a stable canonical ID: `ipsi-training-center` and `ipsi-training-center-2`.
- Add an optional `venueId` field to `trainingScheduleSchema`; when absent, schedules keep using venue 1 as today.
- Resolve venue data once and use the same resolved record for schedule UI and `CourseInstance` JSON-LD.
- Online schedules remain online (no venue `Place` is emitted); offline and hybrid schedules render/emit the selected venue.
- No duplicated addresses in components, pages, or content entries.

## Non-goals

- Venue 2 is **not** the new default; it is selected explicitly per schedule.
- No admin UI, third venue, or free-form venue creation.
- No change to existing published schedule entries unless an entry needs to opt into venue 2.

## Constraints

- `site.ts` is the SSOT for company-wide data; components and structured data must read from it.
- Relationships must use stable IDs, not labels, slugs, or similar-looking names.
- `trainingScheduleSchema` is validated at build time; an unknown `venueId` must fail validation.
- JSON-LD must mirror the venue shown on the page and must not invent address details.

## Approaches considered

1. **Venue registry + `venueId` (chosen).** `site.ts` exports a keyed registry and a default ID. Schedule frontmatter points to a registry key. A single resolver is used by UI and JSON-LD. This avoids duplicated addresses and keeps the relationship explicit and validatable.
2. **Free-text `venue` values.** Rejected: spelling variants would break resolution and the address would still need a separate lookup, so identity would be inferred from a label.
3. **Boolean `venue2: true`.** Rejected: does not generalize and gives no stable identity for future venues.

## Design

### `src/site.ts`

- Export `trainingVenues` as a `const` registry keyed by the two stable IDs.
  - `ipsi-training-center`: existing name; address reuses `organization.contact.address`.
  - `ipsi-training-center-2`: name `IPSI Training Center 2`; address:
    - street: `Apartemen Taman Semanan Indah, Tower Anggrek, Lantai 2 unit 3, Jl. Taman Semanan Raya, Duri Kosambi`
    - city: `Jakarta Barat`
    - province: `DKI Jakarta`
    - countryCode: `ID`
    - postalCode: `11750`
    - addressCountry: `Indonesia`
- Export `DEFAULT_TRAINING_VENUE_ID = "ipsi-training-center"` and `trainingVenueIds` for schema validation.
- Keep `trainingScheduleDefaults` as an alias to the default venue so existing imports continue to work, adding `venueId` alongside `venue`.

### `src/data/training-venues.ts` (new)

- Export `resolveTrainingVenue(venueId?: string)` which returns the matching registry record, falling back to the default venue for missing IDs.
- Unknown IDs are rejected by the schema before rendering, so the resolver's fallback only covers omitted values.

### `src/content.config.ts`

- Replace optional `venue`, `city`, and `province` fields on `trainingScheduleSchema` with `venueId: z.enum(trainingVenueIds).optional()`.
- Keep `locationType`, dates, registration, price, quota, and slug rules unchanged.

### Rendering and structured data

- `src/lib/structured-data.ts`: `TrainingStructuredDataInput.schedules[].venueId` replaces `venue`/`city`/`province`. `trainingPageJsonLd()` resolves the venue and emits a `Place`/`PostalAddress` with the full configured address for non-online schedules; online schedules omit `location`.
- `src/components/page/TrainingScheduleMonths.astro`, `src/components/page/ScheduleArchiveList.astro`, `src/pages/trainings/index.astro`, and `src/pages/en/trainings/index.astro`: resolve the selected venue through the shared helper and display its name/city/province instead of reading free-text fields.
- Detail routes continue to pass `schedules.map(({ data }) => data)` into `trainingPageJsonLd()`; no extra mapping is needed.

### Tests

- Update `tests/training-structured-data.test.mjs` so one schedule uses `venueId: "ipsi-training-center-2"` and asserts the emitted `location.name`, `streetAddress`, `addressLocality`, `addressRegion`, and `postalCode`; keep a default-venue case and an online case.
- Update any schedule component/archive tests that assert venue text.

## Validation and delivery

- Run `corepack pnpm check` and `corepack pnpm test`; fix any failures.
- Commit only the files in this design plus required tests and the design doc.
- Use a clean branch from `upstream/main`; push to the fork and open a new upstream PR (expected next number #77) unless told otherwise.
- Do not include unrelated untracked files (`docs/reviews/`, `public/tnv-system-cert.svg`).
