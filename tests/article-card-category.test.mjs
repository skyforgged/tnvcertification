import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { globSync } from "tinyglobby";
import { parse as parseYaml } from "yaml";
import test from "node:test";
import { getPublishedArticles } from "../src/data/articles.ts";

const cardSource = await readFile(new URL("../src/components/ArticleCard.astro", import.meta.url), "utf8");

function categoryTitle(slug, lang) {
  for (const file of globSync("src/content/categories/*.md", { onlyFiles: true })) {
    const raw = readFileSync(file, "utf8").trimStart();
    if (!raw.startsWith("---")) continue;
    const data = parseYaml(raw.slice(3).split(/\r?\n---/)[0]);
    if (data?.slug === slug && data?.lang === lang) return data.title;
  }
  return null;
}

test("published articles resolve explicit category titles", () => {
  const articles = getPublishedArticles();
  assert.ok(articles.length > 0);
  const withCategory = articles.find((article) => article.categoryIds.length > 0);
  assert.ok(withCategory, "expected at least one article with an explicit category");
  const expected = categoryTitle(withCategory.categoryIds[0], withCategory.lang);
  assert.ok(expected);
  assert.deepEqual(withCategory.categories, [expected]);
});

test("article card renders a category when available", () => {
  assert.match(cardSource, /article\.categories\[0\]/);
  assert.match(cardSource, /article\.categories\.length/);
});
