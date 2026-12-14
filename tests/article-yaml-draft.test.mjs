import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { parse } from "yaml";

const root = process.cwd();
const files = {
  id: path.join(root, "docs/drafts/p16-document-control-iso9001-id.yaml"),
  en: path.join(root, "docs/drafts/p16-document-control-iso9001-en.yaml"),
};

function readDraft(file) {
  return parse(readFileSync(file, "utf8"));
}

test("P16 YAML drafts are valid bilingual article documents", () => {
  const id = readDraft(files.id);
  const en = readDraft(files.en);

  for (const [lang, article] of [["id", id], ["en", en]]) {
    assert.equal(article.schemaVersion, 1);
    assert.equal(article.contentType, "article");
    assert.equal(article.status, "draft");
    assert.equal(article.lang, lang);
    assert.ok(article.slug);
    assert.ok(article.title);
    assert.ok(article.metaDescription);
    assert.ok(article.intro);
    assert.ok(article.featuredImage?.src);
    assert.ok(article.featuredImage?.alt);
    assert.ok(Array.isArray(article.blocks));
    assert.ok(article.blocks.length >= 10, "article must have at least ten H2 sections");

    const ids = article.blocks.map((section) => section.id);
    assert.equal(new Set(ids).size, ids.length, "section IDs must be unique");

    for (const section of article.blocks) {
      assert.equal(section.type, "content-section");
      assert.ok(section.title);
      const h3 = section.content.filter((block) => block.type === "heading");
      assert.ok(h3.length >= 3, `section "${section.title}" must have at least three H3 headings`);
      assert.ok(h3.every((heading) => heading.level === 3));
    }

    const nestedTypes = new Set(article.blocks.flatMap((section) => section.content.map((block) => block.type)));
    for (const requiredType of ["paragraph", "heading", "table", "list", "callout", "howto", "definedTerm"]) {
      assert.ok(nestedTypes.has(requiredType), `missing required block type: ${requiredType}`);
    }

    for (const section of article.blocks) {
      for (const block of section.content.filter((item) => item.type === "table")) {
        const keys = block.columns.map((column) => column.key).sort();
        assert.equal(new Set(keys).size, keys.length, "table column keys must be unique");
        for (const row of block.rows) {
          assert.deepEqual(Object.keys(row).sort(), keys, "table row keys must match table columns");
          if ("revision" in row) assert.equal(typeof row.revision, "string", "document revision codes must remain strings");
        }
      }
    }
  }

  assert.equal(id.translationKey, en.translationKey);
  assert.notEqual(id.slug, en.slug);
  assert.equal(id.blocks.length, en.blocks.length);
});
