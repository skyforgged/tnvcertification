# Training Venue Selection Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let training schedule entries choose between two centrally configured venues, with the same choice reflected in the schedule UI and JSON-LD.

**Architecture:** `site.ts` holds a keyed venue registry with stable IDs. Schedule frontmatter stores `venueId`; a single resolver turns that ID into the configured venue record. UI components and `trainingPageJsonLd()` both call the resolver, so no address is duplicated and no relationship is inferred from a name.

**Tech Stack:** Astro 7+ content collections with Zod, TypeScript 7+ strict, Node's built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-01-training-venue-selection-design.md`

## Global Constraints

- `site.ts` is the single source of truth for company/site-wide data; do not hardcode venue addresses elsewhere.
- Use stable canonical IDs; do not infer relationships from labels, categories, or similar-looking slugs.
- Public copy must contain no word family beginning with `konsult`/`consult` and no internal service-status copy.
- Keep Service, Training, Schedule, Article, and Category as distinct content entities.
- Structured data must mirror supported visible content and must not invent details.
- Do not commit unrelated untracked files (`docs/reviews/`, `public/tnv-system-cert.svg`).
- Run `corepack pnpm check` and `corepack pnpm test`; never claim validation succeeded without running it.
- Do not introduce new dependencies.

## Review Focus

- Unknown `venueId` in frontmatter must fail build-time schema validation instead of silently falling back — Task 1 schema test.
- `locationType: "online"` with a `venueId` must omit the physical `Place` from JSON-LD and must not render the venue line — Task 2 online test and Task 3 UI assertions.
- Missing `venueId` must keep `ipsi-training-center` as the default in both UI and JSON-LD — Task 1 resolver test and Task 2 default test.
- `ipsi-training-center-2` must emit the exact Taman Semanan street, city, province, and postal code, not the default office street — Task 2 venue-2 test.
- Hybrid schedules must use the selected venue and `courseMode: "blended"` — Task 2 hybrid test.

---

### Task 1: Venue registry, resolver, and schedule schema

**Files:**
- Modify: `src/site.ts:40-50`
- Create: `src/data/training-venues.ts`
- Modify: `src/content.config.ts:265-284`
- Test: `tests/training-venues.test.mjs`, `tests/training-and-schedule-schema.test.mjs`
- Include: `docs/superpowers/specs/2026-12-01-training-venue-selection-design.md`, `docs/superpowers/plans/2026-12-01-training-venue-selection.md`

**Interfaces:**
- Consumes: `organization.contact.address` from `src/site.ts`.
- Produces: `trainingVenues` keyed by `TrainingVenueId`; `DEFAULT_TRAINING_VENUE_ID = "ipsi-training-center"`; `trainingVenueIds`; `resolveTrainingVenue(venueId?: string)` returning the matching venue or the default; `trainingScheduleDefaults.venueId`.

- [ ] **Step 1: Create a clean branch from current upstream main**

```bash
git checkout -b fix/training-venue-selection upstream/main
```

Expected: new branch, clean except the two design/plan docs and pre-existing unrelated untracked files.

- [ ] **Step 2: Write failing resolver tests**

Create `tests/training-venues.test.mjs` with tests that assert:

```js
assert.equal(trainingVenues["ipsi-training-center-2"].name, "IPSI Training Center 2");
assert.equal(trainingVenues["ipsi-training-center-2"].address.street,
  "Apartemen Taman Semanan Indah, Tower Anggrek, Lantai 2 unit 3, Jl. Taman Semanan Raya, Duri Kosambi");
assert.equal(trainingVenues["ipsi-training-center-2"].address.city, "Jakarta Barat");
assert.equal(trainingVenues["ipsi-training-center-2"].address.province, "DKI Jakarta");
assert.equal(trainingVenues["ipsi-training-center-2"].address.postalCode, "11750");
assert.equal(resolveTrainingVenue().id, "ipsi-training-center");
assert.equal(resolveTrainingVenue("ipsi-training-center-2").id, "ipsi-training-center-2");
assert.deepEqual([...trainingVenueIds], ["ipsi-training-center", "ipsi-training-center-2"]);
```

- [ ] **Step 3: Write failing schema tests**

Append to `tests/training-and-schedule-schema.test.mjs`:

```js
test("schedule schema accepts a configured venue id", () => {
  const result = collections.trainingSchedules.schema.safeParse({
    ...scheduleInput,
    venueId: "ipsi-training-center-2",
  });
  assert.equal(result.success, true, result.success ? "" : JSON.stringify(result.error.issues));
});

test("schedule schema rejects an unknown venue id", () => {
  const result = collections.trainingSchedules.schema.safeParse({
    ...scheduleInput,
    venueId: "unknown-venue",
  });
  assert.equal(result.success, false);
});

test("schedule schema rejects free-text venue fields", () => {
  const result = collections.trainingSchedules.schema.safeParse({
    ...scheduleInput,
    venue: "IPSI Training Center 2",
    city: "Jakarta Barat",
    province: "DKI Jakarta",
  });
  assert.equal(result.success, false);
});
```

- [ ] **Step 4: Run tests to verify they fail**

Run: `corepack pnpm exec node --test tests/training-venues.test.mjs tests/training-and-schedule-schema.test.mjs`
Expected: FAIL (`src/data/training-venues.ts` missing; `venueId` not recognized and free-text venue fields still accepted).

- [ ] **Step 5: Implement the registry and resolver**

In `src/site.ts`, replace `trainingScheduleDefaults` with:

```ts
export const trainingVenueIds = ["ipsi-training-center", "ipsi-training-center-2"] as const;
export type TrainingVenueId = (typeof trainingVenueIds)[number];

export const trainingVenues = {
  "ipsi-training-center": {
    id: "ipsi-training-center",
    name: "IPSI Training Center",
    address: organization.contact.address,
    addressCountry: "Indonesia",
  },
  "ipsi-training-center-2": {
    id: "ipsi-training-center-2",
    name: "IPSI Training Center 2",
    address: {
      street: "Apartemen Taman Semanan Indah, Tower Anggrek, Lantai 2 unit 3, Jl. Taman Semanan Raya, Duri Kosambi",
      city: "Jakarta Barat",
      province: "DKI Jakarta",
      countryCode: "ID",
      postalCode: "11750",
    },
    addressCountry: "Indonesia",
  },
} as const satisfies Record<TrainingVenueId, {
  id: TrainingVenueId;
  name: string;
  address: {
    street: string;
    city: string;
    province: string;
    countryCode: string;
    postalCode: string;
  };
  addressCountry: string;
}>;

export const DEFAULT_TRAINING_VENUE_ID = "ipsi-training-center";

export const trainingScheduleDefaults = {
  venueId: DEFAULT_TRAINING_VENUE_ID,
  venue: trainingVenues[DEFAULT_TRAINING_VENUE_ID],
} as const;
```

Create `src/data/training-venues.ts` exporting `resolveTrainingVenue(venueId?: string): TrainingVenue`. It returns `trainingVenues[venueId as TrainingVenueId]` when the ID is a key of `trainingVenues`, otherwise `trainingVenues[DEFAULT_TRAINING_VENUE_ID]`.

- [ ] **Step 6: Implement schema validation**

In `src/content.config.ts`, import `trainingVenueIds` from `./site.ts` and replace `venue`, `city`, and `province` in `trainingScheduleSchema` with:

```ts
venueId: z.enum(trainingVenueIds).optional(),
```

Leave all other schedule fields unchanged.

- [ ] **Step 7: Run tests to verify they pass**

Run: `corepack pnpm exec node --test tests/training-venues.test.mjs tests/training-and-schedule-schema.test.mjs`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add src/site.ts src/data/training-venues.ts src/content.config.ts \
  tests/training-venues.test.mjs tests/training-and-schedule-schema.test.mjs \
  docs/superpowers/specs/2026-12-01-training-venue-selection-design.md \
  docs/superpowers/plans/2026-12-01-training-venue-selection.md
git commit -m "feat(schedule): configure selectable training venues"
```

---

### Task 2: CourseInstance JSON-LD uses the selected venue

**Files:**
- Modify: `src/lib/structured-data.ts:247-312`
- Test: `tests/training-structured-data.test.mjs`

**Interfaces:**
- Consumes: `resolveTrainingVenue(venueId?: string)` from `src/data/training-venues.ts`.
- Produces: `TrainingStructuredDataInput.schedules[].venueId?: string`; `CourseInstance.location` derived from the resolved venue, absent for online schedules.

- [ ] **Step 1: Write failing JSON-LD tests**

Append to `tests/training-structured-data.test.mjs`:

```js
const findInstance = (entities, slug) =>
  entities.find((entity) => entity["@type"] === "CourseInstance" && entity["@id"].endsWith(slug));

test("CourseInstance uses the default venue when venueId is omitted", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan", description: "Pelatihan adalah deskripsi.", path, blocks: [],
    schedules: [{ slug: "default-venue", startDate: "2027-01-13", endDate: "2027-01-14", locationType: "offline" }],
  });
  const instance = findInstance(entities, "default-venue");
  assert.equal(instance.location.name, "IPSI Training Center");
  assert.equal(instance.location.address.streetAddress, "WTC 3, Lantai 20 R30, Jl. Jendral Sudirman Kav. 29–31");
  assert.equal(instance.location.address.addressLocality, "Jakarta Selatan");
  assert.equal(instance.location.address.postalCode, "12920");
});

test("CourseInstance uses venue 2 address for a hybrid schedule", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan", description: "Pelatihan adalah deskripsi.", path, blocks: [],
    schedules: [{
      slug: "venue-2", startDate: "2027-02-10", endDate: "2027-02-11",
      locationType: "hybrid", venueId: "ipsi-training-center-2",
    }],
  });
  const instance = findInstance(entities, "venue-2");
  assert.equal(instance.courseMode, "blended");
  assert.equal(instance.location.name, "IPSI Training Center 2");
  assert.equal(instance.location.address.streetAddress,
    "Apartemen Taman Semanan Indah, Tower Anggrek, Lantai 2 unit 3, Jl. Taman Semanan Raya, Duri Kosambi");
  assert.equal(instance.location.address.addressLocality, "Jakarta Barat");
  assert.equal(instance.location.address.addressRegion, "DKI Jakarta");
  assert.equal(instance.location.address.postalCode, "11750");
  assert.equal(instance.location.address.addressCountry, "ID");
});

test("online CourseInstance omits the physical venue even when venueId is present", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan", description: "Pelatihan adalah deskripsi.", path, blocks: [],
    schedules: [{
      slug: "online", startDate: "2027-03-10", endDate: "2027-03-11",
      locationType: "online", venueId: "ipsi-training-center-2",
    }],
  });
  const instance = findInstance(entities, "online");
  assert.equal(instance.courseMode, "online");
  assert.equal("location" in instance, false);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `corepack pnpm exec node --test tests/training-structured-data.test.mjs`
Expected: FAIL for the default street assertion and both venue-2 assertions (current code ignores `venueId` and always uses the default street).

- [ ] **Step 3: Implement venue resolution in JSON-LD**

In `src/lib/structured-data.ts`:

- Import `resolveTrainingVenue` from `../data/training-venues.ts`.
- Replace `venue?: string; city?: string; province?: string;` in `TrainingStructuredDataInput.schedules` with `venueId?: string;`.
- In the schedule mapper, keep `const locationType = schedule.locationType ?? "offline";` and `instance.courseMode = ...`.
- Replace the existing `usesDefaultVenue`/`venueAddress` block with:

```ts
if (locationType !== "online") {
  const venue = resolveTrainingVenue(schedule.venueId);
  instance.location = {
    "@type": "Place",
    name: venue.name,
    address: {
      "@type": "PostalAddress",
      streetAddress: venue.address.street,
      addressLocality: venue.address.city,
      addressRegion: venue.address.province,
      postalCode: venue.address.postalCode,
      addressCountry: venue.address.countryCode,
    },
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `corepack pnpm exec node --test tests/training-structured-data.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/structured-data.ts tests/training-structured-data.test.mjs
git commit -m "feat(seo): emit selected training venue in JSON-LD"
```

---

### Task 3: Schedule UI resolves the selected venue

**Files:**
- Modify: `src/components/page/TrainingScheduleMonths.astro:1-50,115-144`
- Modify: `src/components/page/ScheduleArchiveList.astro:1-55`
- Modify: `src/pages/trainings/index.astro:35-55`
- Modify: `src/pages/en/trainings/index.astro:35-62`
- Test: `tests/training-schedule-months.test.mjs`

**Interfaces:**
- Consumes: `resolveTrainingVenue(venueId?: string)` from `src/data/training-venues.ts`.
- Produces: venue lines on detail, archive, and training index pages derived from the same resolved venue as JSON-LD.

- [ ] **Step 1: Write failing UI source tests**

Append to `tests/training-schedule-months.test.mjs`:

```js
test("venue rendering resolves venueId instead of free-text fields", async () => {
  const archive = await read("src/components/page/ScheduleArchiveList.astro");
  const idIndex = await read("src/pages/trainings/index.astro");
  const enIndex = await read("src/pages/en/trainings/index.astro");
  for (const source of [component, archive, idIndex, enIndex]) {
    assert.match(source, /resolveTrainingVenue\(/);
    assert.doesNotMatch(source, /data\.venue\b|data\.city\b|data\.province\b/);
    assert.doesNotMatch(source, /trainingScheduleDefaults\.venue/);
  }
});

test("venue line is skipped for online schedules", () => {
  const start = component.indexOf('locationType !== "online"');
  assert.notEqual(start, -1);
  assert.ok(component.slice(start, start + 400).includes("training-schedule-venue"));
});
```

Also change the existing `["data.venue || data.city", "training-schedule-venue"]` tuple to `['locationType !== "online"', "training-schedule-venue"]`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `corepack pnpm exec node --test tests/training-schedule-months.test.mjs`
Expected: FAIL because components still use `data.venue`/`trainingScheduleDefaults.venue` and the old condition.

- [ ] **Step 3: Implement UI venue resolution**

In all four UI files:

- Replace the `trainingScheduleDefaults` import with `resolveTrainingVenue`: `../../data/training-venues` in both `src/components/page/*.astro` files, `../../data/training-venues` in `src/pages/trainings/index.astro`, and `../../../data/training-venues` in `src/pages/en/trainings/index.astro`.
- For each schedule, compute `const usesVenue = data.locationType !== "online";` and `const venue = resolveTrainingVenue(data.venueId);` (use `schedule.data` on index pages).
- Build the venue text from `[venue.name, venue.address.city, venue.address.province].filter(Boolean).join(", ")`, rendered only when `usesVenue`.
- Keep the existing semantic classes, labels, and registration/price/quota behavior unchanged.

- [ ] **Step 4: Run full validation**

Run: `corepack pnpm check && corepack pnpm test`
Expected: PASS; pre-existing glob-loader category slug warnings are acceptable. No test failures.

- [ ] **Step 5: Commit, push, and open PR**

```bash
git add src/components/page/TrainingScheduleMonths.astro \
  src/components/page/ScheduleArchiveList.astro \
  src/pages/trainings/index.astro src/pages/en/trainings/index.astro \
  tests/training-schedule-months.test.mjs
git commit -m "feat(schedule): show selected venue in schedule UI"
git push -u origin fix/training-venue-selection
```

Then open an upstream PR from `skyforgged:fix/training-venue-selection` to `tnvcertification:main` using the repository's existing PAT/API workflow. Expected PR number: #77.
