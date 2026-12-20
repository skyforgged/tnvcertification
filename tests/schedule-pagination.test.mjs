import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";

test("Indonesian schedule archive paginates into 2 crawlable pages", () => {
  const readPage = (page) => readFileSync(
    page === 1 ? "dist/schedules/index.html" : `dist/schedules/page/${page}/index.html`,
    "utf8",
  );
  let total = 0;
  for (let page = 1; page <= 2; page += 1) {
    const html = readPage(page);
    assert.equal((html.match(/Detail program/g) ?? []).length, 24, `page ${page}`);
    total += 24;
  }
  assert.equal(total, 48);
  assert.ok(!existsSync("dist/schedules/page/3/index.html"));

  const second = readPage(2);
  assert.match(second, /<link rel="canonical" href="[^"]*\/schedules\/page\/2\/"/);
  assert.match(second, /href="\/schedules\/"/);
  assert.doesNotMatch(second, /href="\/schedules\/page\/1\/"/);
  assert.doesNotMatch(second, /href="\/schedules\/page\/3\/"/);
  assert.match(second, /aria-current="page"/);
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

test("built schedule archive pages emit valid CollectionPage, ItemList, Event, and BreadcrumbList JSON-LD", () => {
  const cases = [
    { file: "dist/schedules/index.html", lang: "id", page: 1, trainingPrefix: "/trainings/" },
    { file: "dist/schedules/page/2/index.html", lang: "id", page: 2, trainingPrefix: "/trainings/" },
    { file: "dist/en/schedules/index.html", lang: "en", page: 1, trainingPrefix: "/en/trainings/" },
    { file: "dist/en/schedules/page/2/index.html", lang: "en", page: 2, trainingPrefix: "/en/trainings/" },
  ];

  for (const { file, lang, page, trainingPrefix } of cases) {
    const html = readFileSync(file, "utf8");
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical, `${file}: missing canonical`);

    const ldRaw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(ldRaw, `${file}: missing JSON-LD script`);
    const graph = JSON.parse(ldRaw)["@graph"];
    assert.ok(Array.isArray(graph), `${file}: JSON-LD @graph missing`);

    assert.ok(graph.some((node) => node["@type"] === "Organization"), `${file}: missing Organization`);

    const collection = graph.find((node) => node["@type"] === "CollectionPage");
    assert.ok(collection, `${file}: missing CollectionPage`);
    assert.equal(collection.inLanguage, lang, `${file}: CollectionPage inLanguage`);
    assert.deepEqual(collection.mainEntity, { "@id": `${canonical}#itemlist` }, `${file}: CollectionPage mainEntity`);
    assert.deepEqual(collection.breadcrumb, { "@id": `${canonical}#breadcrumb` }, `${file}: CollectionPage breadcrumb`);

    const list = graph.find((node) => node["@type"] === "ItemList");
    assert.ok(list, `${file}: missing ItemList`);
    assert.equal(list.numberOfItems, 24, `${file}: ItemList numberOfItems`);
    assert.equal(list.itemListElement.length, 24, `${file}: ItemList element count`);

    const events = graph.filter((node) => node["@type"] === "Event");
    assert.equal(events.length, 24, `${file}: Event count`);

    const breadcrumb = graph.find((node) => node["@type"] === "BreadcrumbList");
    assert.ok(breadcrumb, `${file}: missing BreadcrumbList`);
    assert.equal(breadcrumb.itemListElement.length, page === 1 ? 2 : 3, `${file}: BreadcrumbList length`);

    for (const event of events) {
      const eventPath = new URL(event.url).pathname;
      const distTarget = `dist${eventPath}index.html`;
      assert.ok(existsSync(distTarget), `${file}: Event URL does not resolve to built page: ${event.url} (${distTarget})`);
      const aboutPath = new URL(event.about["@id"]).pathname;
      assert.ok(aboutPath.startsWith(trainingPrefix), `${file}: Event.about ${aboutPath} must start with ${trainingPrefix}`);
      if (event.url === canonical) {
        const fragment = new URL(event["@id"]).hash.slice(1);
        assert.ok(html.includes(`id="${fragment}"`), `${file}: missing DOM anchor id="${fragment}"`);
      }
      assert.equal(event.eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode", `${file}: ${event["@id"]} eventAttendanceMode`);
      assert.equal(event.location?.["@type"], "Place", `${file}: ${event["@id"]} location @type`);
      assert.equal(event.location?.name, "IPSI Training Center 2", `${file}: ${event["@id"]} location name`);
      assert.equal(event.location?.address?.addressLocality, "Jakarta Barat", `${file}: ${event["@id"]} location city`);
      assert.equal(event.location?.address?.postalCode, "11750", `${file}: ${event["@id"]} location postalCode`);
      assert.ok(typeof event.image === "string" && event.image.startsWith("https://"), `${file}: ${event["@id"]} image`);
      assert.equal(event.performer?.["@id"], "https://www.tnv-certification.com/#organization", `${file}: ${event["@id"]} performer`);
      assert.equal("offers" in event, false, `${file}: ${event["@id"]} must omit offers without price`);
    }
  }
});
