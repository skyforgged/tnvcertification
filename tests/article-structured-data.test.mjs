import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import nodePath from "node:path";
import test from "node:test";
import { ORGANIZATION_ID, articlePageJsonLd, createArticleGraph, pageJsonLdGraph } from "../src/lib/structured-data.ts";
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
  const entities = articlePageJsonLd({
    ...input,
    relatedServices: [
      { name: "Penilaian CSMS", description: "Deskripsi layanan CSMS.", path: "/services/csms-contractor-safety-management-system/" },
    ],
  });
  const ids = entities.filter((e) => ["WebPageElement", "FAQPage", "HowTo"].includes(e["@type"])).map((e) => e["@id"]);
  assert.deepEqual(ids, [
    `${url}#teknik-pelaksanaan-audit`,
    `${url}#faq-artikel`,
    `${url}#langkah-audit`,
  ]);

  const article = entities.find((e) => e["@type"] === "Article");
  assert.equal(article.description, input.description);
  assert.equal(article.mainEntityOfPage, url);
  assert.deepEqual(article.author, { "@id": ORGANIZATION_ID });
  assert.equal("about" in article, false);

  const term = entities.find((e) => e["@type"] === "DefinedTerm");
  assert.equal(term["@id"], `${url}#defined-term`);
  assert.equal(term.name, input.name);
  assert.equal(term.description, input.description);
  assert.equal(term.url, url);
  assert.equal("inDefinedTermSet" in term, false);

  const service = entities.find((e) => e["@type"] === "Service");
  assert.equal(service.name, "Penilaian CSMS");

  const breadcrumb = entities.find((e) => e["@type"] === "BreadcrumbList");
  assert.equal(breadcrumb.itemListElement[0].name, "Beranda");
  assert.equal(breadcrumb.itemListElement[1].name, "Artikel");
  assert.equal(breadcrumb.itemListElement[1].item, new URL("/articles/", siteSettings.url).toString());

  const enEntities = articlePageJsonLd({ ...input, path: "/en/articles/contoh-artikel/", lang: "en" });
  const enBreadcrumb = enEntities.find((e) => e["@type"] === "BreadcrumbList");
  assert.equal(enBreadcrumb.itemListElement[1].item, new URL("/en/articles/", siteSettings.url).toString());

  const graph = pageJsonLdGraph(entities);
  const page = graph["@graph"].find((e) => e["@type"] === "WebPage");
  assert.equal(page.description, input.metaDescription);
  assert.equal("mainEntity" in page, false);
  assert.equal("breadcrumb" in page, false);
  assert.deepEqual(page.hasPart, [{ "@id": `${url}#teknik-pelaksanaan-audit` }]);
  assert.equal(graph["@graph"].some((e) => "@context" in e), false);
});

test("built CSMS articles (ID & EN) render required sections, CTAs, distinct images, hreflang, and top-level JSON-LD", () => {
  const idHtml = readFileSync("dist/articles/contractor-safety-management-system/index.html", "utf8");
  const requiredH2s = [
    "Safety Management adalah",
    "Safety Management System adalah",
    "CSMS Pertamina",
    "Contoh CSMS Pertamina lengkap",
    "Contoh CSMS Lengkap PDF",
    "Contoh Dokumen CSMS gratis",
    "Safety Management System penerbangan",
    "Safety Management System di kapal",
  ];
  for (const h2 of requiredH2s) {
    assert.ok(idHtml.includes(`>${h2}</h2>`), `ID missing H2: ${h2}`);
  }
  assert.ok(idHtml.includes('href="/csms/"'), "ID missing /csms/ CTA link");
  assert.ok(idHtml.includes('href="https://wa.me/6282227217776"'), "ID missing WhatsApp CTA link");
  assert.ok(idHtml.includes("contractor-safety-management-system-01.webp"), "ID missing image 01");
  assert.match(idHtml, /rel="alternate"[^>]*hreflang="en"[^>]*\/en\/articles\/contractor-safety-management-system-guide\//);
  assert.ok(idHtml.includes('id="artikel-terkait"'), "ID missing related articles section");

  const enHtml = readFileSync("dist/en/articles/contractor-safety-management-system-guide/index.html", "utf8");
  assert.match(enHtml, /<html lang="en"/);
  assert.ok(enHtml.includes('href="/en/csms/"'), "EN missing /en/csms/ CTA link");
  assert.ok(enHtml.includes('href="https://wa.me/6282227217776"'), "EN missing WhatsApp CTA link");
  assert.ok(enHtml.includes("contractor-safety-management-system-02.webp"), "EN missing image 02");
  assert.match(enHtml, /rel="alternate"[^>]*hreflang="id"[^>]*\/articles\/contractor-safety-management-system\//);
  assert.ok(enHtml.includes('id="artikel-terkait"'), "EN missing related articles section");

  for (const existingId of [
    "dist/articles/audit-csms-adalah/index.html",
    "dist/articles/sistem-manajemen-keselamatan-kontraktor/index.html",
  ]) {
    const html = readFileSync(existingId, "utf8");
    assert.ok(html.includes('id="artikel-terkait"'), `${existingId}: missing related articles section`);
    assert.ok(html.includes('href="/articles/contractor-safety-management-system/"'), `${existingId}: missing link to new ID CSMS article`);
  }
  for (const existingEn of [
    "dist/en/articles/what-is-a-csms-audit/index.html",
    "dist/en/articles/contractor-safety-management-system/index.html",
  ]) {
    const html = readFileSync(existingEn, "utf8");
    assert.ok(html.includes('id="artikel-terkait"'), `${existingEn}: missing related articles section`);
    assert.ok(html.includes('href="/en/articles/contractor-safety-management-system-guide/"'), `${existingEn}: missing link to new EN CSMS article`);
  }

  for (const [label, html, expectedArticlesUrl] of [
    ["ID", idHtml, "https://www.tnv-certification.com/articles/"],
    ["EN", enHtml, "https://www.tnv-certification.com/en/articles/"],
  ]) {
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(match, `${label}: missing JSON-LD script`);
    const graph = JSON.parse(match[1])["@graph"] ?? [];
    const types = new Set(graph.map((node) => node["@type"]));
    for (const expectedType of [
      "Organization",
      "Article",
      "DefinedTerm",
      "Service",
      "ItemList",
      "HowTo",
      "FAQPage",
      "BreadcrumbList",
      "WebPage",
    ]) {
      assert.ok(types.has(expectedType), `${label}: missing top-level JSON-LD type: ${expectedType}`);
    }
    const breadcrumb = graph.find((node) => node["@type"] === "BreadcrumbList");
    assert.equal(breadcrumb.itemListElement[1].item, expectedArticlesUrl, `${label}: wrong articles breadcrumb URL`);
  }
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
