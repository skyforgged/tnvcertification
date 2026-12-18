import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { parse as parseYaml } from "yaml";

const directory = new URL("../src/content/training/", import.meta.url);
const files = readdirSync(directory)
  .filter((name) => name.endsWith(".md") && !name.endsWith("-en.md"))
  .sort();
const entries = files.map((file) => {
  const raw = readFileSync(new URL(file, directory), "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  return { file, raw, data: match ? parseYaml(match[1]) : {}, body: match ? match[2] : "" };
});

const expected = [
  ["Pelatihan Auditor Internal ISO 9001", "pelatihan-auditor-internal-iso-9001"],
  ["Pelatihan Auditor Internal ISO 14001", "pelatihan-auditor-internal-iso-14001"],
  ["Pelatihan Internal Auditor Migrasi ISO 14001", "pelatihan-internal-auditor-migrasi-iso-14001"],
  ["Pelatihan Auditor Internal ISO 50001", "pelatihan-auditor-internal-iso-50001"],
  ["Pelatihan Auditor Internal ISO 27001", "pelatihan-auditor-internal-iso-27001"],
  ["Pelatihan Auditor Internal ISO 22000", "pelatihan-auditor-internal-iso-22000"],
  ["Pelatihan Auditor Internal ISO 45001", "pelatihan-auditor-internal-iso-45001"],
  ["Pelatihan Auditor Internal ISO 13485", "pelatihan-auditor-internal-iso-13485"],
  ["Pelatihan Auditor Internal IATF 16949", "pelatihan-auditor-internal-iatf-16949"],
  ["Pelatihan Auditor Internal ISO 15189", "pelatihan-auditor-internal-iso-15189"],
  ["Pelatihan Auditor Internal ISO 22301", "pelatihan-auditor-internal-iso-22301"],
  ["Pelatihan Auditor Internal ISO 17025", "pelatihan-auditor-internal-iso-17025"],
  ["Pelatihan Auditor Internal FSSC 22000", "pelatihan-auditor-internal-fssc-22000"],
  ["Pelatihan Auditor Internal cGMP", "pelatihan-auditor-internal-cgmp"],
];

const internalEntries = entries.filter((entry) => entry.data.programType !== "lead-auditor");
const leadAuditorEntries = entries.filter((entry) => entry.data.programType === "lead-auditor");

test("Indonesian training collection contains exactly the 14 unique IAS internal auditor programs", () => {
  assert.equal(internalEntries.length, 14);
  assert.deepEqual(
    internalEntries.map((entry) => entry.data.slug).sort(),
    expected.map(([, slug]) => slug).sort(),
  );
  assert.ok(!files.some((file) => file.startsWith("pelatihan-sertifikasi-")));
});

test("the lead auditor catalogue contains all 13 approved programs", () => {
  assert.deepEqual(
    leadAuditorEntries.map((entry) => [entry.data.title, entry.data.slug]).sort(),
    [
      ["Pelatihan Lead Auditor ISO 9001", "pelatihan-lead-auditor-iso-9001"],
      ["Pelatihan Lead Auditor ISO 14001:2026", "pelatihan-lead-auditor-iso-14001-2026"],
      ["Pelatihan Lead Auditor ISO 45001", "pelatihan-lead-auditor-iso-45001"],
      ["Pelatihan Lead Auditor ISO 50001", "pelatihan-lead-auditor-iso-50001"],
      ["Pelatihan Lead Auditor ISO/IEC 27001", "pelatihan-lead-auditor-iso-iec-27001"],
      ["Pelatihan Lead Auditor ISO 22000", "pelatihan-lead-auditor-iso-22000"],
      ["Pelatihan Lead Auditor ISO 22301", "pelatihan-lead-auditor-iso-22301"],
      ["Pelatihan Lead Auditor IATF 16949", "pelatihan-lead-auditor-iatf-16949"],
      ["Pelatihan Lead Auditor ISO 13485", "pelatihan-lead-auditor-iso-13485"],
      ["Pelatihan Lead Auditor ISO 15189", "pelatihan-lead-auditor-iso-15189"],
      ["Pelatihan Lead Auditor ISO/IEC 17025", "pelatihan-lead-auditor-iso-iec-17025"],
      ["Pelatihan Lead Auditor FSSC 22000", "pelatihan-lead-auditor-fssc-22000"],
      ["Pelatihan Lead Auditor cGMP", "pelatihan-lead-auditor-cgmp"],
    ].sort(),
  );
});

test("every training title is unique and starts with Pelatihan", () => {
  const titles = entries.map((entry) => entry.data.title);
  assert.equal(new Set(titles).size, entries.length);
  for (const title of titles) {
    assert.match(title, /^Pelatihan\b/);
  }
});

test("every training intro is one paragraph beginning with its title and adalah", () => {
  for (const { file, data } of entries) {
    const intro = String(data.intro ?? "");
    assert.equal(intro.split(/\n\s*\n/).length, 1, `${file}: intro must be one paragraph`);
    assert.match(intro, new RegExp(`^${data.title} adalah `), `${file}: intro must begin with title adalah`);
  }
});

test("every training has a unique metaDescription distinct from intro and image alt", () => {
  const descriptions = entries.map((entry) => entry.data.metaDescription);
  assert.equal(new Set(descriptions).size, entries.length);
  for (const { file, data } of entries) {
    assert.notEqual(data.metaDescription, data.intro, `${file}: metaDescription duplicates intro`);
    assert.notEqual(data.metaDescription, data.featuredImage?.alt, `${file}: metaDescription duplicates alt`);
  }
});

test("every training featured image alt explains the title with adalah", () => {
  for (const { file, data } of entries) {
    assert.match(String(data.featuredImage?.alt ?? ""), /adalah/, `${file}: alt must use adalah`);
  }
});

test("no training entry uses consultation wording", () => {
  for (const { file, raw } of entries) {
    assert.doesNotMatch(raw, /konsult|consult/i, `${file}: prohibited terminology`);
  }
});

test("each training uses a distinct primary image source", () => {
  const sources = entries.map((entry) => entry.data.featuredImage?.src);
  assert.equal(new Set(sources).size, sources.length, "training primary images must be unique");
  for (const source of sources) {
    assert.match(String(source), /^\/images\/training\/[\w-]+\.webp$/);
  }
});


test("batch 1 internal auditor pages contain applied audit material and no unresolved template tokens", () => {
  const batchOne = [
    "pelatihan-auditor-internal-iso-50001.md",
    "pelatihan-auditor-internal-iso-9001.md",
    "pelatihan-auditor-internal-iatf-16949.md",
    "pelatihan-auditor-internal-iso-17025.md",
    "pelatihan-auditor-internal-iso-22000.md",
    "pelatihan-auditor-internal-iso-22301.md",
    "pelatihan-auditor-internal-iso-27001.md",
    "pelatihan-auditor-internal-iso-13485.md",
    "pelatihan-auditor-internal-iso-15189.md",
  ];
  const english = [
    "0211-iso-50001-en.md",
    "0212-iso-9001-en.md",
    "0202-iatf-16949-en.md",
    "0206-iso-17025-en.md",
    "0207-iso-22000-en.md",
    "0208-iso-22301-en.md",
    "0209-iso-27001-en.md",
    "0203-iso-13485-en.md",
    "0205-iso-15189-en.md",
  ];

  for (const file of [...batchOne, ...english]) {
    const raw = readFileSync(new URL(file, directory), "utf8");
    assert.ok(!raw.includes("${"), `${file}: unresolved template token`);
    assert.match(raw, /-practice(?:-en)?"/, `${file}: applied audit section is missing`);
  }
});


test("batch 2 training pages contain no unresolved templates", () => {
  const batchTwo = [
    "pelatihan-auditor-internal-iso-14001.md",
    "0204-iso-14001-en.md",
    "pelatihan-auditor-internal-iso-45001.md",
    "0210-iso-45001-en.md",
    "pelatihan-auditor-internal-fssc-22000.md",
    "0201-fssc-22000-en.md",
    "pelatihan-auditor-internal-cgmp.md",
    "0200-cgmp-en.md",
    "pelatihan-internal-auditor-migrasi-iso-14001.md",
    "0213-migrasi-iso-14001-en.md",
    "pelatihan-lead-auditor-iso-9001.md",
    "0214-9001-lead-auditor-en.md",
    "pelatihan-lead-auditor-iso-14001.md",
    "0215-14001-lead-auditor-en.md",
    "pelatihan-lead-auditor-iso-45001.md",
    "0216-45001-lead-auditor-en.md",
    "pelatihan-lead-auditor-iso-50001.md",
    "0217-50001-lead-auditor-en.md",
  ];

  for (const file of batchTwo) {
    const raw = readFileSync(new URL(file, directory), "utf8");
    assert.ok(!raw.includes("${"), `${file}: unresolved template token`);
  }
});

test("batch 2 expanded training pages include applied audit and workflow blocks", () => {
  const expanded = [
    "pelatihan-auditor-internal-iso-45001.md",
    "0210-iso-45001-en.md",
    "pelatihan-internal-auditor-migrasi-iso-14001.md",
    "0213-migrasi-iso-14001-en.md",
    "pelatihan-lead-auditor-iso-9001.md",
    "0214-9001-lead-auditor-en.md",
    "pelatihan-lead-auditor-iso-14001.md",
    "0215-14001-lead-auditor-en.md",
    "pelatihan-lead-auditor-iso-45001.md",
    "0216-45001-lead-auditor-en.md",
    "pelatihan-lead-auditor-iso-50001.md",
    "0217-50001-lead-auditor-en.md",
  ];

  for (const file of expanded) {
    const raw = readFileSync(new URL(file, directory), "utf8");
    assert.match(raw, /applied-audit/, `${file}: applied audit section is missing`);
    assert.match(raw, /"type":"howto"/, `${file}: how-to workflow is missing`);
    assert.match(raw, /"type":"faq"/, `${file}: FAQ block is missing`);
    assert.match(raw, /"type":"cta"/, `${file}: training CTA is missing`);
  }
});
