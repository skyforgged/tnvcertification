import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { parse as parseYaml } from "yaml";
import { pageEntryId } from "../src/lib/page-entry-id.ts";

test("pageEntryId derives the Astro entry ID from a numeric frontmatter id", () => {
  assert.equal(pageEntryId({ id: 20, slug: "home", lang: "id" }), "20");
  assert.equal(pageEntryId({ id: 35, slug: "home", lang: "en" }), "35");
  assert.equal(pageEntryId({ id: 22, slug: "csms", lang: "id" }), "22");
});

test("pageEntryId rejects missing or non-positive ids", () => {
  assert.throws(() => pageEntryId({ slug: "home" }), /positive numeric id/);
  assert.throws(() => pageEntryId({ id: 0, slug: "home" }), /positive numeric id/);
});

test("page frontmatter ids are unique across all entries", async () => {
  const dir = new URL("../src/content/pages/", import.meta.url);
  const files = (await readdir(dir)).filter((file) => file.endsWith(".md"));
  const seen = new Map();
  for (const file of files) {
    const raw = await readFile(new URL(file, dir), "utf8");
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    assert.ok(match, `${file}: missing frontmatter`);
    const data = parseYaml(match[1]);
    assert.equal(typeof data.id, "number", `${file}: id must be a number`);
    assert.ok(Number.isInteger(data.id) && data.id > 0, `${file}: id must be a positive integer`);
    assert.ok(!seen.has(data.id), `${file}: duplicate page id ${data.id} already used by ${seen.get(data.id)}`);
    seen.set(data.id, file);
  }
});
