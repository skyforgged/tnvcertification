import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { parse } from "yaml";

const root = process.cwd();
const files = {
  id: path.join(root, "docs/drafts/p18-automotive-quality-management-system-id.yaml"),
  en: path.join(root, "docs/drafts/p18-automotive-quality-management-system-en.yaml"),
};
const readDraft = (file) => parse(readFileSync(file, "utf8"));

test("P18 Automotive Quality Management System drafts are valid bilingual YAML articles", () => {
  const id = readDraft(files.id);
  const en = readDraft(files.en);
  for (const [lang, article] of [["id", id], ["en", en]]) {
    assert.equal(article.schemaVersion, 1);
    assert.equal(article.contentType, "article");
    assert.equal(article.draftId, "P18");
    assert.equal(article.status, "draft");
    assert.equal(article.lang, lang);
    assert.ok(article.title && article.slug && article.metaDescription && article.intro);
    assert.ok(article.featuredImage?.src && article.featuredImage?.alt);
    assert.equal(article.blocks.length, 12);
    assert.equal(new Set(article.blocks.map((section) => section.id)).size, 12);
    for (const section of article.blocks) {
      assert.equal(section.type, "content-section");
      assert.ok(section.content.filter((block) => block.type === "heading" && block.level === 3).length >= 3);
      for (const block of section.content.filter((item) => item.type === "table")) {
        const keys = block.columns.map((column) => column.key).sort();
        assert.equal(new Set(keys).size, keys.length);
        for (const row of block.rows) assert.deepEqual(Object.keys(row).sort(), keys);
      }
    }
    const types = new Set(article.blocks.flatMap((section) => section.content.map((block) => block.type)));
    for (const type of ["paragraph", "heading", "table", "list", "callout", "howto", "definedTerm"]) assert.ok(types.has(type));
  }
  assert.equal(id.translationKey, en.translationKey);
  assert.notEqual(id.slug, en.slug);
  assert.equal(id.blocks.length, en.blocks.length);
  assert.notEqual(id.title, en.title);
});
