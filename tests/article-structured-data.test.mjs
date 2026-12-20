import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import nodePath from "node:path";
import test from "node:test";
import { articlePageJsonLd, createArticleGraph, pageJsonLdGraph } from "../src/lib/structured-data.ts";
import { siteSettings } from "../src/site.ts";

const path = "/articles/contoh-artikel/";
const url = new URL(path, siteSettings.url).toString();

const input = {
  name: "Contoh artikel",
  description: "Contoh artikel adalah tulisan informatif yang menjelaskan topik tertentu secara ringkas.",
  metaDescription: "Deskripsi SEO untuk contoh artikel.",
  path,
  image: "/images/contoh.jpg",
  lang: "id",
  datePublished: "2026-11-01",
  dateModified: "2026-11-02",
  blocks: [
    { type: "content-section", id: "teknik-pelaksanaan-audit", title: "Teknik mengumpulkan dan mengevaluasi bukti audit", description: "Paragraf pembuka." },
    { type: "faq", id: "faq-artikel", items: [{ question: "Apa?", answer: "Jawaban." }] },
    { type: "howto", id: "langkah-audit", steps: [{ title: "Satu", description: "Langkah pertama." }] },
  ],
};

test("article block nodes share the training anchor convention and stay in the graph", () => {
  const entities = articlePageJsonLd(input);
  const ids = entities.filter((e) => ["WebPageElement", "FAQPage", "HowTo"].includes(e["@type"])).map((e) => e["@id"]);
  assert.deepEqual(ids, [
    `${url}#teknik-pelaksanaan-audit`,
    `${url}#faq-artikel`,
    `${url}#langkah-audit`,
  ]);

  const article = entities.find((e) => e["@type"] === "Article");
  assert.equal(article.description, input.description);
  assert.equal(article.mainEntityOfPage, url);

  const graph = pageJsonLdGraph(entities);
  const page = graph["@graph"].find((e) => e["@type"] === "WebPage");
  assert.equal(page.description, input.metaDescription);
  assert.equal("mainEntity" in page, false);
  assert.equal("breadcrumb" in page, false);
  assert.deepEqual(page.hasPart, [{ "@id": `${url}#teknik-pelaksanaan-audit` }]);
  assert.equal(graph["@graph"].some((e) => "@context" in e), false);
});

test("createArticleGraph emits top-level Article and DefinedTerm without folding or empty stubs", () => {
  for (const lang of ["id", "en"]) {
    const graph = createArticleGraph({
      url,
      title: input.name,
      description: input.description,
      pubDate: "2026-11-01T00:00:00Z",
      updatedDate: "2026-11-02T00:00:00Z",
      author: "TNV Certification",
      image: "/images/contoh.jpg",
      lang,
      definedTerm: { name: input.name, description: input.description },
    });
    const nodes = graph["@graph"];
    assert.equal(nodes.some((n) => "@context" in n), false);
    const page = nodes.find((n) => n["@type"] === "WebPage");
    assert.equal("mainEntity" in page, false);
    const article = nodes.find((n) => n["@type"] === "Article");
    assert.equal(article.inLanguage, lang);
    assert.equal(article.mainEntityOfPage, url);
    assert.equal("about" in article, false);
    const term = nodes.find((n) => n["@type"] === "DefinedTerm");
    assert.equal(term.url, url);
    assert.equal("inDefinedTermSet" in term, false);
  }
});

test("built HTML pages do not fold dedicated Schema.org entities under WebPage or nest @context", () => {
  function walk(dir) {
    const out = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = nodePath.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (entry.name.endsWith(".html")) out.push(full);
    }
    return out;
  }

  const folded = [];
  const nestedCtx = [];
  for (const file of walk("dist")) {
    const html = readFileSync(file, "utf8");
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!match) continue;
    const graph = JSON.parse(match[1])["@graph"] ?? [];
    if (graph.some((node) => "@context" in node)) nestedCtx.push(file);
    const byId = new Map(graph.map((node) => [node["@id"], node]));
    const check = (value, parentType, prop) => {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) return value.forEach((item) => check(item, parentType, prop));
      const keys = Object.keys(value);
      if (keys.length === 1 && keys[0] === "@id") {
        const target = byId.get(value["@id"]);
        if (target && /WebPage|CollectionPage|AboutPage/.test(String(parentType))) {
          const targetType = Array.isArray(target["@type"]) ? target["@type"].join("+") : target["@type"];
          if (targetType !== "WebPageElement" && targetType !== "Organization") {
            folded.push(`${file}: ${parentType}.${prop} -> ${targetType}`);
          }
        }
        return;
      }
      for (const [k, v] of Object.entries(value)) check(v, parentType, k);
    };
    for (const node of graph) {
      const nodeType = Array.isArray(node["@type"]) ? node["@type"].join("+") : node["@type"];
      for (const [k, v] of Object.entries(node)) {
        if (k !== "@id") check(v, nodeType, k);
      }
    }
  }
  assert.deepEqual(nestedCtx, []);
  assert.deepEqual(folded, []);
});
