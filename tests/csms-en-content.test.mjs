import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import { parse as parseYaml } from "yaml";
import { parseFrontmatterContent } from "../src/lib/content-validation.ts";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const slugs = ["kepemimpinan-komitmen","kebijakan-sasaran","organisasi-tanggungjawab","manajemen-risiko","perencanaan-prosedur","implementasi-pemantauan","audit-tinjauan","pencapaian-kinerja","pencapaian-lainnya"];
const entries = await Promise.all(slugs.map(async (slug, index) => {
  const id = 46 + index;
  const path = `../src/content/pages/00${id}-halaman-csms-${slug}-en.md`;
  const raw = await read(path);
  return { slug, path, raw, data: parseYaml(raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "{}") };
}));

test("English CSMS topic route resolves all nine translated topics", async () => {
  const route = await read("../src/pages/en/csms/[slug].astro");
  const dataSource = await read("../src/data/pages.ts");
  assert.match(route, /getCsmsTopicEntries\("en"\)/);
  assert.match(route, /canonical=\{canonical\}/);
  assert.match(dataSource, /getCsmsTopicEntries\(lang: "id" \| "en" = "id"\)/);
  assert.equal(entries.length, 9);
});

for (const { slug, path, raw, data } of entries) {
  test(`English CSMS topic ${slug} is complete and policy-compliant`, async () => {
    for (const field of ["title", "intro", "metaDescription", "pubDate", "slug", "translationKey"]) assert.ok(data[field], `${path}: missing ${field}`);
    assert.equal(data.lang, "en");
    assert.equal(data.draft, false);
    assert.equal(data.slug, `csms/${slug}`);
    assert.ok(data.intro.startsWith(`${data.title} is`));
    assert.ok(data.featuredImage.alt.includes(data.title) && data.featuredImage.alt.includes(" is "));
    assert.ok(data.featuredImage.alt.length < data.intro.length);
    assert.doesNotMatch(raw, /consultation|consulting|consultant/i);
    assert.equal(data.blocks.filter((block) => block.type === "hero").length, 1);
    assert.equal(data.blocks.filter((block) => block.type === "content-section").length, 2);
    assert.equal(data.blocks.filter((block) => block.type === "faq").length, 1);
    const cta = data.blocks.find((block) => block.type === "cta");
    assert.equal(cta.link.url, "/en/services/");
    assert.match(cta.link.label, /View services/);
    const { headings } = parseFrontmatterContent(data);
    assert.equal(headings.filter((heading) => heading.level === 1).length, 1);
    for (let i = 1; i < headings.length; i++) assert.ok(headings[i].level <= headings[i - 1].level + 1, `${path}: heading level skipped`);
    const svgPath = new URL(`../assets/illustrations/source/csms-${slug}.svg`, import.meta.url);
    const webpPath = new URL(`../public/images/illustrations/csms-${slug}-en.webp`, import.meta.url);
    assert.ok((await stat(svgPath)).size > 0);
    assert.ok((await stat(webpPath)).size > 0);
  });
}

test("English CSMS topics have dedicated SVG masters with English titles", async () => {
  for (const slug of slugs) {
    const master = await read(`../assets/illustrations/source/csms-${slug}-en.svg`).catch(() => null);
    assert.ok(master, `csms-${slug}-en.svg: missing English SVG master`);
    const title = master.match(/<title[^>]*>([^<]*)<\/title>/)?.[1] ?? "";
    assert.ok(title.length > 0, `csms-${slug}-en.svg: empty title`);
    assert.match(title, /^[A-Za-z0-9 ,'()&\-.]+$/, `csms-${slug}-en.svg: title must be English`);
  }
});

test("English CSMS WebP illustrations are not byte-identical to Indonesian ones", async () => {
  for (const slug of slugs) {
    const idWebp = await readFile(new URL(`../public/images/illustrations/csms-${slug}.webp`, import.meta.url));
    const enWebp = await readFile(new URL(`../public/images/illustrations/csms-${slug}-en.webp`, import.meta.url));
    const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
    assert.notEqual(hash(enWebp), hash(idWebp), `csms-${slug}-en.webp duplicates csms-${slug}.webp`);
  }
});

test("English CSMS service illustration has its own master and WebP", async () => {
  const master = await read("../assets/illustrations/source/service-csms-assessment-en.svg");
  assert.match(master, /<title[^>]*>Contractor Safety Management System Assessment<\/title>/);
  const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
  const idWebp = await readFile(new URL("../public/images/illustrations/service-csms-assessment.webp", import.meta.url));
  const enWebp = await readFile(new URL("../public/images/illustrations/service-csms-assessment-en.webp", import.meta.url));
  assert.notEqual(hash(enWebp), hash(idWebp), "service-csms-assessment-en.webp duplicates service-csms-assessment.webp");
});

const idServiceRaw = await read("../src/content/services/csms-contractor-safety-management-system.md");
const enServiceRaw = await read("../src/content/services/csms-contractor-safety-management-system-en.md");
const idService = parseYaml(idServiceRaw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "{}");
const enService = parseYaml(enServiceRaw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "{}");

test("CSMS service language variants are published", () => {
  assert.equal(idService.draft, false);
  assert.equal(enService.draft, false);
  assert.notEqual(idService.slug, enService.slug);
  assert.equal(enService.slug, "contractor-safety-management-system-assessment");
  assert.equal(idService.translationKey, enService.translationKey);
  assert.equal(enService.lang, "en");
  assert.ok(enService.intro.startsWith(`${enService.title} is`));
  assert.ok(enService.featuredImage.alt.includes(enService.title));
  assert.ok(enService.featuredImage.alt.length < enService.intro.length);
  assert.doesNotMatch(enServiceRaw, /consultation|consulting|consultant/i);
});
