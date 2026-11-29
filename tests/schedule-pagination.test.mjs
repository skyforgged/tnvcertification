import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";

test("Indonesian schedule archive paginates into 14 crawlable pages", () => {
  const readPage = (page) => readFileSync(
    page === 1 ? "dist/schedules/index.html" : `dist/schedules/page/${page}/index.html`,
    "utf8",
  );
  let total = 0;
  for (let page = 1; page <= 14; page += 1) {
    const html = readPage(page);
    assert.equal((html.match(/Detail program/g) ?? []).length, 24, `page ${page}`);
    total += 24;
  }
  assert.equal(total, 336);
  assert.ok(!existsSync("dist/schedules/page/15/index.html"));

  const second = readPage(2);
  assert.match(second, /<link rel="canonical" href="[^"]*\/schedules\/page\/2\/"/);
  assert.match(second, /href="\/schedules\/"/);
  assert.match(second, /href="\/schedules\/page\/3\/"/);
  assert.doesNotMatch(second, /href="\/schedules\/page\/1\/"/);
  assert.match(second, /aria-current="page"/);

  const last = readPage(14);
  assert.doesNotMatch(last, /href="\/schedules\/page\/15\/"/);
});

test("paginated schedule URLs have no fabricated sitemap lastmod", () => {
  const sitemap = readdirSync("dist").find((name) => /^sitemap.*\.xml$/.test(name));
  assert.ok(sitemap, "build must emit a sitemap");
  for (const block of readFileSync(`dist/${sitemap}`, "utf8").split("<url>")) {
    if (/\/schedules\/page\/\d+\//.test(block)) assert.doesNotMatch(block, /<lastmod>/);
  }
});

test("schedule pagination pages reuse the archive hero within one image group", () => {
  const primarySrc = (html) => html.match(/data-page-image src="([^"]+)"/)?.[1];
  const indexSrc = primarySrc(readFileSync("dist/schedules/index.html", "utf8"));
  const secondSrc = primarySrc(readFileSync("dist/schedules/page/2/index.html", "utf8"));
  assert.ok(indexSrc);
  assert.equal(secondSrc, indexSrc);
});

test("English schedule pagination is localized and canonical", () => {
  const html = readFileSync("dist/en/schedules/page/2/index.html", "utf8");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<link rel="canonical" href="[^"]*\/en\/schedules\/page\/2\/"/);
  assert.match(html, /rel="alternate" hreflang="id" href="[^"]*\/schedules\/page\/2\/"/);
  assert.equal((html.match(/Program details/g) ?? []).length, 24);
  assert.match(html, /href="\/en\/trainings\//);
  assert.doesNotMatch(html, /href="\/trainings\//);
  assert.doesNotMatch(html, /Detail program|Pendaftaran dibuka|Pendaftaran ditutup|Kuota terpenuhi|Tatap muka/);
});
