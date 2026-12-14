import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { parse } from "yaml";

const root = process.cwd();
const files = {
  id: path.join(root, "docs/drafts/p22-contractor-safety-management-system-id.yaml"),
  en: path.join(root, "docs/drafts/p22-contractor-safety-management-system-en.yaml"),
};
const readDraft = (file) => parse(readFileSync(file, "utf8"));

test("P22 Contractor Safety Management System drafts are valid bilingual YAML articles", () => {
  const id = readDraft(files.id);
  const en = readDraft(files.en);
  for (const [lang, article] of [["id", id], ["en", en]]) {
    assert.equal(article.schemaVersion, 1);
    assert.equal(article.contentType, "article");
    assert.equal(article.draftId, "P22");
    assert.equal(article.status, "draft");
    assert.equal(article.lang, lang);
    assert.ok(article.title && article.slug && article.metaDescription && article.intro);
    assert.ok(article.featuredImage?.src && article.featuredImage?.alt);
    const sections = article.blocks.filter((block) => block.type === "content-section");
    assert.equal(sections.length, 13);
    assert.equal(new Set(sections.map((section) => section.id)).size, 13);
    for (const section of sections) {
      assert.equal(section.content.filter((block) => block.type === "heading" && block.level === 3).length, 3);
    }
    const types = new Set(sections.flatMap((section) => section.content.map((block) => block.type)));
    for (const type of ["paragraph", "heading", "table", "list", "callout", "howto", "definedTerm"]) assert.ok(types.has(type));
    assert.equal(article.blocks.at(-1).type, "faq");
    assert.equal(article.blocks.at(-1).items.length, 7);
  }
  assert.equal(id.translationKey, en.translationKey);
  assert.notEqual(id.title, en.title);
  assert.match(id.intro, /adalah/);
  assert.match(en.intro, / is /);
  for (const phrase of ["Safety Management System penerbangan", "Contoh CSMS Lengkap PDF", "Safety Management System di kapal", "Contoh Dokumen CSMS gratis", "Safety Management adalah", "CSMS Pertamina", "CSMS PLN"]) {
    const fullText = JSON.stringify(id);
    assert.ok(fullText.includes(phrase), `Missing search phrase: ${phrase}`);
  }
  assert.equal(JSON.stringify(id).includes("https://"), false);
  assert.equal(JSON.stringify(en).includes("https://"), false);
});
