# Schedule Archive Pagination Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Paginate the `/schedules/` archive server-side at 24 entries per page, with matching Indonesian and English routes, crawlable navigation, and per-page canonical metadata.

**Architecture:** A single async query module selects, filters, sorts, and slices published schedules for either language. Both the Indonesian and English index routes and their new `/page/N/` routes consume that module. Shared Astro components render the schedule list and pagination so the four routes do not duplicate markup or labels.

**Tech Stack:** Astro 7+, TypeScript strict, Node test runner with `tsx`, existing `getPageLinks`/`getAdjacentPageHrefs` helpers. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-29-schedule-pagination-design.md`

## Global Constraints

- Page size is exactly **24** entries; with 336 current entries there are **14** pages.
- Published means `registrationStatus !== "cancelled"` and a matching training exists for the requested language (`id` or `en`).
- Ordering must use `sortSchedulesByStartDate` from `src/lib/schedule-display.ts`; slicing happens after sorting.
- Page 1 stays `/schedules/` and `/en/schedules/`; pages 2–14 use `/schedules/page/N/` and `/en/schedules/page/N/`.
- No changes to `trainingScheduleSchema`, `pages/*.md` frontmatter, H1, meta description, or editorial copy.
- No consultation vocabulary and no internal service-status copy in public content.
- No fabricated `lastmod` for paginated URLs; sitemap must omit it when no content date supports it.
- Validation gate: `bash /tmp/opencode/run-gates.sh`; direct test command: `node --import tsx --test <test files>`.

## Review Focus

- **Page boundaries:** page 1 has no Previous link; page 14 has no Next link; `/schedules/page/15/` does not exist — covered by Task 2 ID built-page test.
- **Coverage and ordering:** every one of the 336 schedules appears exactly once across the 14 pages, 24 per page — covered by Task 2 total-count/per-page test.
- **English isolation:** English pages use English labels and English training links, with no Indonesian copy — covered by Task 3 EN built-page test.
- **Locale switching on paginated URLs:** `/schedules/page/7/` resolves to `/en/schedules/page/7/` and back — covered by Task 1 locale-switch test.
- **Metadata per page:** canonical and hreflang alternates point to the same page number, and no paginated sitemap URL gets a fabricated `lastmod` — covered by Task 1 alternates test and Task 2 built-page/sitemap tests.

---

### Task 1: Shared schedule archive query and cross-locale metadata

**Files:**
- Create: `src/data/schedules.ts`
- Modify: `src/lib/page-alternates.ts`
- Modify: `src/lib/locale-switch.ts`
- Test: `tests/schedule-pagination.test.mjs` (new)
- Test: `tests/language-switch.test.mjs`
- Test: `tests/pagination.test.mjs`

**Interfaces:**
- Consumes: `sortSchedulesByStartDate` from `src/lib/schedule-display.ts`; `getPageLinks` and `getAdjacentPageHrefs` from `src/lib/pagination.ts`.
- Produces: `SCHEDULE_PAGE_SIZE = 24`; `ScheduleArchiveItem = { schedule: CollectionEntry<"trainingSchedules">; training: CollectionEntry<"training"> }`; `ScheduleArchivePage = { items: ScheduleArchiveItem[]; page: number; pageCount: number }`; `getScheduleArchivePage(lang: "id" | "en", page: number): Promise<ScheduleArchivePage>`; `schedulePageAlternates(page: number): SeoAlternate[]`; locale-switch mapping for `/schedules/page/N/`.

- [ ] **Step 1: Write failing tests**

Create `tests/schedule-pagination.test.mjs` with the usual `node:assert/strict` and `node:fs` imports, then add source-level assertions:

```js
test("schedule archive uses one shared, deterministic query", () => {
  const source = readFileSync("src/data/schedules.ts", "utf8");
  assert.match(source, /SCHEDULE_PAGE_SIZE = 24/);
  assert.match(source, /getScheduleArchivePage\(lang: "id" \| "en", page: number\)/);
  assert.match(source, /registrationStatus !== "cancelled"/);
  assert.match(source, /sortSchedulesByStartDate/);
  assert.match(source, /slice\(\(page - 1\) \* SCHEDULE_PAGE_SIZE/);
});
```

In `tests/pagination.test.mjs`, extend the existing imports with `schedulePageAlternates` from `src/lib/page-alternates.ts` and `siteSettings` from `src/site.ts` (or the project's existing `site.ts` path), then add:

```js
test("schedulePageAlternates maps the same page number in both languages", () => {
  assert.deepEqual(schedulePageAlternates(2).map(({ lang, href }) => [lang, href]), [
    ["id", `${siteSettings.url}/schedules/page/2/`],
    ["en", `${siteSettings.url}/en/schedules/page/2/`],
  ]);
  assert.deepEqual(schedulePageAlternates(1), []);
});
```

In `tests/language-switch.test.mjs`, add:

```js
test("schedule pagination links Indonesian to English and back", () => {
  assert.equal(options("/schedules/page/7/")[1].href, "/en/schedules/page/7/");
  assert.equal(options("/en/schedules/page/7/", "en")[0].href, "/schedules/page/7/");
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --import tsx --test tests/schedule-pagination.test.mjs tests/pagination.test.mjs tests/language-switch.test.mjs`

Expected: FAIL because `src/data/schedules.ts` does not exist, `schedulePageAlternates` is not exported, and the locale switch does not map schedule pagination.

- [ ] **Step 3: Implement the query module and metadata helpers**

Create `src/data/schedules.ts` with the exact exports in the Interfaces block. Fetch `trainingSchedules` and published `training` entries for the requested language in parallel; build a slug map; filter out `cancelled` entries and schedules without a matching training; sort the remaining schedule entries with `sortSchedulesByStartDate`; compute `pageCount = Math.max(1, ceil(length / SCHEDULE_PAGE_SIZE))`; return the `slice` and resolved training pairs.

In `src/lib/page-alternates.ts`, export `schedulePageAlternates(page)` using the same URL shape as `articlePageAlternates`, with `/schedules/page/${page}/` and `/en/schedules/page/${page}/`, returning `[]` for page < 2.

In `src/lib/locale-switch.ts`, add a `SCHEDULE_PAGINATION_PATH = /^\/(en\/)?schedules\/page\/(\d+)\/$/` branch beside the article pagination branch that returns the same page number in the other language.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `node --import tsx --test tests/schedule-pagination.test.mjs tests/pagination.test.mjs tests/language-switch.test.mjs`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/data/schedules.ts src/lib/page-alternates.ts src/lib/locale-switch.ts tests/schedule-pagination.test.mjs tests/pagination.test.mjs tests/language-switch.test.mjs
git commit -m "feat: share schedule archive query and pagination metadata"
```

### Task 2: Indonesian schedule pagination routes and shared rendering

**Files:**
- Create: `src/lib/schedule-archive-labels.ts`
- Create: `src/components/page/ScheduleArchiveList.astro`
- Create: `src/components/page/SchedulePagination.astro`
- Create: `src/pages/schedules/page/[page].astro`
- Modify: `src/pages/schedules/index.astro`
- Test: `tests/schedule-pagination.test.mjs`

**Interfaces:**
- Consumes: `getScheduleArchivePage`, `SCHEDULE_PAGE_SIZE`, `ScheduleArchiveItem` from Task 1; `getPageLinks`/`getAdjacentPageHrefs` from `src/lib/pagination.ts`; `pageAlternates` and `schedulePageAlternates` from `src/lib/page-alternates.ts`.
- Produces: `ScheduleArchiveList` with props `{ items: ScheduleArchiveItem[]; lang: "id" | "en" }`; `SchedulePagination` with props `{ page: number; pageCount: number; root: string; lang: "id" | "en" }`; `indonesianScheduleLabels` exporting the existing Indonesian UI strings.

- [ ] **Step 1: Write the failing built-page test**

Append to `tests/schedule-pagination.test.mjs`:

```js
test("Indonesian schedule archive paginates into 14 crawlable pages", () => {
  const readPage = (page) => readFileSync(
    page === 1 ? "dist/schedules/index.html" : `dist/schedules/page/${page}/index.html`,
    "utf8",
  );
  let total = 0;
  for (let page = 1; page <= 14; page += 1) {
    const html = readPage(page);
    assert.equal((html.match(/Detail program/g) ?? []).length, 24, `page ${page}`);
    total += 24;
  }
  assert.equal(total, 336);
  assert.ok(!existsSync("dist/schedules/page/15/index.html"));

  const second = readPage(2);
  assert.match(second, /<link rel="canonical" href="[^"]*\/schedules\/page\/2\/"/);
  assert.match(second, /href="\/schedules\/"/);
  assert.match(second, /href="\/schedules\/page\/3\/"/);
  assert.doesNotMatch(second, /href="\/schedules\/page\/1\/"/);
  assert.match(second, /aria-current="page"/);

  const last = readPage(14);
  assert.doesNotMatch(last, /href="\/schedules\/page\/15\/"/);
});

test("paginated schedule URLs have no fabricated sitemap lastmod", () => {
  const sitemap = readdirSync("dist").find((name) => /^sitemap.*\.xml$/.test(name));
  assert.ok(sitemap, "build must emit a sitemap");
  for (const block of readFileSync(`dist/${sitemap}`, "utf8").split("<url>")) {
    if (/\/schedules\/page\/\d+\//.test(block)) assert.doesNotMatch(block, /<lastmod>/);
  }
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run build && node --import tsx --test tests/schedule-pagination.test.mjs`

Expected: FAIL because `dist/schedules/page/2/index.html` does not exist and `dist/schedules/index.html` still contains all 336 entries.

- [ ] **Step 3: Implement the shared components and Indonesian routes**

Create `src/lib/schedule-archive-labels.ts` exporting `indonesianScheduleLabels` with the exact strings currently hardcoded in `src/pages/schedules/index.astro` (`Pendaftaran dibuka`, `Pendaftaran ditutup`, `Kuota terpenuhi`, `Informasi pendaftaran menyusul`, `Tatap muka`, `Metode menyusul`, `Biaya:`, `Detail program`, `Daftar`, `Sebelumnya`, `Berikutnya`). Move the strings; do not reword them.

Create `ScheduleArchiveList.astro` rendering the current `<article>` markup for `items`, selecting Indonesian labels from `indonesianScheduleLabels` or English labels from `englishLabels.schedule` by `lang`, using `scheduleDateLabel` with locale `id-ID`/`en-US`, and linking to `/trainings/${slug}/` or `trainingPath(data)` by `lang`. Keep `trainingScheduleDefaults` venue handling from the current routes.

Create `SchedulePagination.astro` rendering a `<nav aria-label="Pagination">` with `getPageLinks(page, pageCount, root)`, `getAdjacentPageHrefs(page, pageCount, root)`, `aria-current="page"` on the active link, and Previous/Next labels from the language-specific labels.

Replace the list and pagination markup in `src/pages/schedules/index.astro` with `<ScheduleArchiveList items={items} lang="id" />` and `<SchedulePagination page={1} pageCount={pageCount} root="/schedules/" lang="id" />`. Keep `ScheduleArchiveLayout` and hero resolution from `getPageEntry("schedules")`.

Create `src/pages/schedules/page/[page].astro`. Its `getStaticPaths()` calls `getScheduleArchivePage("id", 1)`, then emits `{ params: { page: String(n) }, props: { page: n } }` for `n = 2..pageCount`. The route resolves the page entry, calls `getScheduleArchivePage("id", page)`, and renders the same layout, list, and pagination component. Set `title` to `${hero?.title ?? entry.data.title} — Halaman ${page}`, `canonical` to `/schedules/page/${page}/`, and `alternates` to `schedulePageAlternates(page)`.

- [ ] **Step 4: Rebuild and run the test to verify it passes**

Run: `npm run build && node --import tsx --test tests/schedule-pagination.test.mjs`

Expected: PASS with 14 pages, 24 entries each, correct canonical/navigation, and no paginated sitemap `lastmod`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/schedule-archive-labels.ts src/components/page/ScheduleArchiveList.astro src/components/page/SchedulePagination.astro src/pages/schedules/index.astro src/pages/schedules/page/[page].astro tests/schedule-pagination.test.mjs
git commit -m "feat: paginate Indonesian schedule archive"
```

### Task 3: English schedule pagination routes

**Files:**
- Modify: `src/pages/en/schedules/index.astro`
- Create: `src/pages/en/schedules/page/[page].astro`
- Test: `tests/schedule-pagination.test.mjs`

**Interfaces:**
- Consumes: everything from Tasks 1–2; `englishLabels.schedule` and `englishLabels.pagination`; `trainingPath` from `src/lib/training-routing.ts`.
- Produces: localized English pagination pages with the same 24-entry page size and 14-page count.

- [ ] **Step 1: Write the failing English built-page test**

Append to `tests/schedule-pagination.test.mjs`:

```js
test("English schedule pagination is localized and canonical", () => {
  const html = readFileSync("dist/en/schedules/page/2/index.html", "utf8");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<link rel="canonical" href="[^"]*\/en\/schedules\/page\/2\/"/);
  assert.match(html, /rel="alternate" hreflang="id" href="[^"]*\/schedules\/page\/2\/"/);
  assert.equal((html.match(/Program detail/g) ?? []).length, 24);
  assert.match(html, /href="\/en\/trainings\//);
  assert.doesNotMatch(html, /href="\/trainings\//);
  assert.doesNotMatch(html, /Detail program|Pendaftaran dibuka|Pendaftaran ditutup|Kuota terpenuhi|Tatap muka/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run build && node --import tsx --test tests/schedule-pagination.test.mjs`

Expected: FAIL because `dist/en/schedules/page/2/index.html` does not exist.

- [ ] **Step 3: Implement the English routes**

Replace the list and pagination markup in `src/pages/en/schedules/index.astro` with `<ScheduleArchiveList items={items} lang="en" />` and `<SchedulePagination page={1} pageCount={pageCount} root="/en/schedules/" lang="en" />`, keeping `getPageEntry("schedules", "en")`, `ScheduleArchiveLayout`, `pageAlternates("schedules")`, and `lang="en"`.

Create `src/pages/en/schedules/page/[page].astro` mirroring the Indonesian page route with `getScheduleArchivePage("en", page)`, `schedulePageAlternates(page)`, `canonical={`/en/schedules/page/${page}/`}`, and `alternates={schedulePageAlternates(page)}`.

- [ ] **Step 4: Rebuild and run the test to verify it passes**

Run: `npm run build && node --import tsx --test tests/schedule-pagination.test.mjs`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/en/schedules/index.astro src/pages/en/schedules/page/[page].astro tests/schedule-pagination.test.mjs
git commit -m "feat: paginate English schedule archive"
```

### Task 4: Full validation

**Files:** none; verification only.

**Interfaces:**
- Consumes: all previous tasks.

- [ ] **Step 1: Run the full gate**

Run: `bash /tmp/opencode/run-gates.sh`

Expected: `ALL_GATES_OK`, with 579 + newly added tests passing and all four audits exiting 0.

- [ ] **Step 2: Inspect the final diff**

Run: `git diff --check && git status --short --branch && git log --oneline 60c3630..HEAD`

Expected: clean tree, no whitespace errors, and only commits from this plan.

- [ ] **Step 3: Report, do not deploy**

Report files changed, gate results, and commit hashes. Do not copy `dist/` to the docroot unless explicitly requested.
