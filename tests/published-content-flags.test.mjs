import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { parse as parseYaml } from "yaml";

const contentRoot = new URL("../src/content/", import.meta.url);
const collections = ["articles", "categories", "pages", "services", "training", "training-schedules"];

async function readFrontmatter(collection, file) {
  const url = new URL(`${collection}/${file}`, contentRoot);
  const raw = await readFile(url, "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, `${collection}/${file}: missing frontmatter`);
  return { collection, file, data: parseYaml(match[1]) };
}

const entries = await Promise.all(
  collections.map(async (collection) => {
    const files = (await readdir(new URL(`${collection}/`, contentRoot))).filter((file) => file.endsWith(".md"));
    return Promise.all(files.map((file) => readFrontmatter(collection, file)));
  }),
).then((groups) => groups.flat());

test("only explicitly approved content entries remain drafts", () => {
  const drafts = entries
    .filter(({ data }) => data.draft === true)
    .map(({ file, data }) => `${file} (${data.title ?? "untitled"})`);
  assert.deepEqual(drafts, [
    "iso-15189-medical-laboratory-accreditation.md (ISO 15189:2022 Medical Laboratory Accreditation Facilitation)",
    "layanan-akreditasi-laboratorium-medis-iso-15189.md (Layanan Fasilitasi Akreditasi Laboratorium Medis SNI ISO 15189:2022)",
    "layanan-akreditasi-laboratorium-sni-iso-iec-17025.md (Layanan Fasilitasi Akreditasi Laboratorium Pengujian dan Kalibrasi SNI ISO/IEC 17025:2017)",
    "sni-iso-iec-17025-laboratory-accreditation.md (SNI ISO/IEC 17025:2017 Testing and Calibration Laboratory Accreditation Facilitation)",
  ]);
});

test("published editorial entries have a pubDate and an existing featured image", () => {
  const incomplete = entries
    .filter(({ collection }) => collection !== "categories")
    .filter(({ data }) => data.draft !== true)
    .filter(({ data }) => {
      const src = data.featuredImage?.src;
      return !data.pubDate || !src || !existsSync(new URL(`../public${src}`, import.meta.url));
    })
    .map(({ file }) => file);
  assert.deepEqual(incomplete, []);
});
