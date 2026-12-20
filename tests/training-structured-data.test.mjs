import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { pageJsonLdGraph, trainingIndexPageJsonLd, trainingPageJsonLd } from "../src/lib/structured-data.ts";
import { siteSettings } from "../src/site.ts";

const path = "/trainings/pelatihan-auditor-internal-fssc-22000/";
const url = new URL(path, siteSettings.url).toString();

test("CourseInstance uses only Schema.org properties and is linked from Course", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan Auditor Internal FSSC 22000",
    description: "Pelatihan Auditor Internal FSSC 22000 adalah program pelatihan untuk memahami audit internal FSSC 22000.",
    metaDescription: "Pelatihan auditor internal FSSC 22000 untuk memahami persyaratan dan praktik audit.",
    path,
    blocks: [],
    schedules: [
      { slug: "batch-1", startDate: "2027-01-13", endDate: "2027-01-14", locationType: "offline" },
    ],
  });

  const instances = entities.filter((entity) => entity["@type"] === "CourseInstance");
  assert.equal(instances.length, 1);
  assert.equal("course" in instances[0], false, "course is not a CourseInstance property in schema.org");

  const course = entities.find((entity) => entity["@type"] === "Course");
  assert.equal(course["@id"], `${url}#course`);
  assert.equal(course.description, "Pelatihan Auditor Internal FSSC 22000 adalah program pelatihan untuk memahami audit internal FSSC 22000.");
  assert.deepEqual(course.hasCourseInstance, [{ "@id": instances[0]["@id"] }]);

  const webPage = entities.find((entity) => entity["@type"] === "WebPage");
  assert.equal(webPage.description, "Pelatihan auditor internal FSSC 22000 untuk memahami persyaratan dan praktik audit.");
});

test("content-section blocks contribute a WebPageElement anchored to the rendered section id", () => {
  const blocks = [{
    type: "content-section",
    id: "teknik-pelaksanaan-audit",
    title: "Teknik mengumpulkan dan mengevaluasi bukti audit",
    description: "Kesimpulan audit harus didasarkan pada informasi yang relevan dan dapat diverifikasi.",
    items: [{ title: "Wawancara personel", description: "Auditor mengajukan pertanyaan terbuka." }],
  }];
  const entities = trainingPageJsonLd({
    name: "Pelatihan Auditor Internal FSSC 22000",
    description: "Pelatihan auditor internal FSSC 22000.",
    path,
    blocks,
  });

  const section = entities.find((entity) => entity["@type"] === "WebPageElement");
  assert.equal(section["@id"], `${url}#teknik-pelaksanaan-audit`);
  assert.equal(section.name, "Teknik mengumpulkan dan mengevaluasi bukti audit");
  assert.equal(section.description, blocks[0].description);
  assert.equal(section.hasPart.length, 1);
  assert.equal(section.hasPart[0]["@type"], "CreativeWork");
  assert.equal(section.hasPart[0].name, "Wawancara personel");
  assert.equal(section.hasPart[0].description, blocks[0].items[0].description);
  assert.equal("image" in section, false);

  const page = entities.find((entity) => entity["@type"] === "WebPage");
  assert.deepEqual(page.hasPart, [{ "@id": section["@id"] }]);
});

test("FAQ and HowTo @id fragments match their rendered section anchors and stay top-level", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan",
    description: "Deskripsi pelatihan.",
    path,
    blocks: [
      { type: "faq", id: "faq-utama", items: [{ question: "Apa?", answer: "Jawaban." }] },
      { type: "howto", id: "tahapan-audit", steps: [{ title: "Satu", description: "Langkah pertama." }] },
    ],
  });
  const faq = entities.find((e) => e["@type"] === "FAQPage");
  const howTo = entities.find((e) => e["@type"] === "HowTo");
  const page = entities.find((e) => e["@type"] === "WebPage");
  assert.equal(faq["@id"], `${url}#faq-utama`);
  assert.equal(howTo["@id"], `${url}#tahapan-audit`);
  assert.equal("hasPart" in page, false, "FAQPage and HowTo must stay top-level, not inside WebPage.hasPart");
});

test("blocks without an explicit id use a deterministic anchor derived from their title", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan",
    description: "Deskripsi pelatihan.",
    path,
    blocks: [{ type: "content-section", title: "Pemeriksaan Dokumen", description: "Teks." }],
  });
  const section = entities.find((entity) => entity["@type"] === "WebPageElement");
  assert.equal(section["@id"], `${url}#pemeriksaan-dokumen`);
});

test("section nodes omit absent optional fields and survive graph assembly", () => {
  const graph = pageJsonLdGraph(trainingPageJsonLd({
    name: "Pelatihan",
    description: "Deskripsi pelatihan.",
    path,
    blocks: [{ type: "content-section", id: "ringkas", title: "Ringkasan" }],
  }));
  const section = graph["@graph"].find((entity) => entity["@type"] === "WebPageElement");
  assert.equal("description" in section, false);
  assert.equal("hasPart" in section, false);
  assert.ok(graph["@graph"].some((entity) =>
    entity["@type"] === "WebPage" &&
    entity.hasPart?.some((part) => part["@id"] === section["@id"])));
});

test("content-section with schema ItemList emits a top-level ItemList with numbered ListItems", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan",
    description: "Deskripsi pelatihan.",
    path,
    blocks: [{
      type: "content-section",
      id: "tujuan-dan-kompetensi-peserta",
      schema: "ItemList",
      title: "Tujuan dan kompetensi yang dikembangkan",
      description: "Paragraf pembuka.",
      items: [
        { title: "Memahami kriteria audit", description: "Mengenali kriteria." },
        { title: "Merencanakan kegiatan audit", description: "Menentukan tujuan." },
      ],
    }],
  });

  const itemList = entities.find((entity) => entity["@type"] === "ItemList");
  assert.ok(itemList);
  assert.equal(itemList["@id"], `${url}#tujuan-dan-kompetensi-peserta`);
  assert.equal(itemList.name, "Tujuan dan kompetensi yang dikembangkan");
  assert.equal(itemList.description, "Paragraf pembuka.");
  assert.equal(itemList.numberOfItems, 2);
  assert.deepEqual(itemList.itemListElement, [
    { "@type": "ListItem", position: 1, name: "Memahami kriteria audit", description: "Mengenali kriteria." },
    { "@type": "ListItem", position: 2, name: "Merencanakan kegiatan audit", description: "Menentukan tujuan." },
  ]);
  assert.equal(entities.some((entity) => entity["@type"] === "WebPageElement"), false);
  const page = entities.find((entity) => entity["@type"] === "WebPage");
  assert.equal("hasPart" in page, false, "ItemList must stay top-level, not inside WebPage.hasPart");
});

test("schema ItemList without items omits ItemList, WebPageElement, and hasPart", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan",
    description: "Deskripsi pelatihan.",
    path,
    blocks: [{ type: "content-section", id: "kosong", schema: "ItemList", title: "Kosong" }],
  });
  assert.equal(entities.some((entity) => entity["@type"] === "ItemList"), false);
  assert.equal(entities.some((entity) => entity["@type"] === "WebPageElement"), false);
  const page = entities.find((entity) => entity["@type"] === "WebPage");
  assert.equal("hasPart" in page, false);
});

test("content-section without schema keeps the CreativeWork array", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan",
    description: "Deskripsi pelatihan.",
    path,
    blocks: [{
      type: "content-section",
      id: "standar",
      title: "Standar",
      items: [{ title: "Satu", description: "Teks." }],
    }],
  });
  const section = entities.find((entity) => entity["@type"] === "WebPageElement");
  assert.equal(Array.isArray(section.hasPart), true);
  assert.equal(section.hasPart[0]["@type"], "CreativeWork");
});

const findInstance = (entities, slug) =>
  entities.find((entity) => entity["@type"] === "CourseInstance" && entity["@id"].endsWith(slug));

test("CourseInstance uses the default venue when venueId is omitted", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan", description: "Pelatihan adalah deskripsi.", path, blocks: [],
    schedules: [{ slug: "default-venue", startDate: "2027-01-13", endDate: "2027-01-14", locationType: "offline" }],
  });
  const instance = findInstance(entities, "default-venue");
  assert.equal(instance.location.name, "IPSI Training Center");
  assert.equal(instance.location.address.streetAddress, "WTC 3, Lantai 20 R30, Jl. Jendral Sudirman Kav. 29–31");
  assert.equal(instance.location.address.addressLocality, "Jakarta Selatan");
  assert.equal(instance.location.address.postalCode, "12920");
});

test("CourseInstance uses venue 2 address for a hybrid schedule", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan", description: "Pelatihan adalah deskripsi.", path, blocks: [],
    schedules: [{
      slug: "venue-2", startDate: "2027-02-10", endDate: "2027-02-11",
      locationType: "hybrid", venueId: "ipsi-training-center-2",
    }],
  });
  const instance = findInstance(entities, "venue-2");
  assert.equal(instance.courseMode, "blended");
  assert.equal(instance.location.name, "IPSI Training Center 2");
  assert.equal(instance.location.address.streetAddress,
    "Apartemen Taman Semanan Indah, Tower Anggrek, Lantai 2 unit 3, Jl. Taman Semanan Raya, Duri Kosambi");
  assert.equal(instance.location.address.addressLocality, "Jakarta Barat");
  assert.equal(instance.location.address.addressRegion, "DKI Jakarta");
  assert.equal(instance.location.address.postalCode, "11750");
  assert.equal(instance.location.address.addressCountry, "ID");
});

test("online CourseInstance omits the physical venue even when venueId is present", () => {
  const entities = trainingPageJsonLd({
    name: "Pelatihan", description: "Pelatihan adalah deskripsi.", path, blocks: [],
    schedules: [{
      slug: "online", startDate: "2027-03-10", endDate: "2027-03-11",
      locationType: "online", venueId: "ipsi-training-center-2",
    }],
  });
  const instance = findInstance(entities, "online");
  assert.equal(instance.courseMode, "online");
  assert.equal("location" in instance, false);
});

test("trainingIndexPageJsonLd emits a single ItemList of Course nodes without Events, offers, or ratings", () => {
  for (const config of [
    { lang: "id", path: "/trainings/", homeName: "Beranda", trainingsName: "Pelatihan", name: "Pelatihan ISO" },
    { lang: "en", path: "/en/trainings/", homeName: "Home", trainingsName: "Trainings", name: "ISO Training" },
  ]) {
    const pageUrl = new URL(config.path, siteSettings.url).toString();
    const coursePath = config.lang === "en"
      ? "/en/trainings/pelatihan-auditor-internal-cgmp/"
      : "/trainings/pelatihan-auditor-internal-cgmp/";
    const graph = pageJsonLdGraph(trainingIndexPageJsonLd({
      name: config.name,
      description: `${config.name} description.`,
      metaDescription: `${config.name} meta.`,
      path: config.path,
      image: "/images/training-index.webp",
      lang: config.lang,
      definedTerms: [{ title: config.name, description: "Summary." }],
      definedTermsName: config.name,
      trainings: [
        {
          name: "cGMP Training",
          description: "cGMP course description.",
          path: coursePath,
          image: "/images/training/cgmp.webp",
        },
      ],
    }));

    const nodes = graph["@graph"];
    assert.ok(nodes.some((node) => node["@type"] === "Organization"));

    const itemLists = nodes.filter((node) => node["@type"] === "ItemList");
    assert.equal(itemLists.length, 1);
    assert.equal(itemLists[0]["@id"], `${pageUrl}#training-list`);
    assert.equal(itemLists[0].numberOfItems, 1);
    assert.equal(nodes.some((node) => node["@type"] === "Event"), false);

    const collection = nodes.find((node) => node["@type"] === "CollectionPage");
    assert.equal(collection.inLanguage, config.lang);
    assert.equal("mainEntity" in collection, false);
    assert.equal("breadcrumb" in collection, false);

    const course = nodes.find((node) => node["@type"] === "Course");
    assert.equal(course.image, new URL("/images/training/cgmp.webp", siteSettings.url).toString());
    assert.equal("offers" in course, false);
    assert.equal("aggregateRating" in course, false);

    const breadcrumb = nodes.find((node) => node["@type"] === "BreadcrumbList");
    assert.equal(breadcrumb.itemListElement.length, 2);
    assert.equal(breadcrumb.itemListElement[0].name, config.homeName);
    assert.equal(breadcrumb.itemListElement[1].name, config.trainingsName);
  }
});

test("built training index pages emit a single Course ItemList and no Event nodes", () => {
  for (const file of ["dist/trainings/index.html", "dist/en/trainings/index.html"]) {
    const html = readFileSync(file, "utf8");
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical, `${file}: missing canonical`);

    const ldRaw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(ldRaw, `${file}: missing JSON-LD`);
    const nodes = JSON.parse(ldRaw)["@graph"];

    const itemLists = nodes.filter((node) => node["@type"] === "ItemList");
    assert.equal(itemLists.length, 1, `${file}: expected exactly 1 ItemList`);
    assert.equal(itemLists[0]["@id"], `${canonical}#training-list`, `${file}: ItemList @id`);
    assert.equal(itemLists[0].numberOfItems, 27, `${file}: ItemList numberOfItems`);
    assert.equal(itemLists[0].itemListElement.length, 27, `${file}: ItemList length`);
    assert.equal(nodes.some((node) => node["@type"] === "Event"), false, `${file}: must not emit Event nodes`);
    assert.equal(nodes.some((node) => String(node["@id"]).endsWith("#schedule-list")), false, `${file}: must not emit #schedule-list`);

    const collection = nodes.find((node) => node["@type"] === "CollectionPage");
    assert.equal("mainEntity" in collection, false, `${file}: CollectionPage must not fold ItemList under mainEntity`);
    assert.equal("breadcrumb" in collection, false, `${file}: CollectionPage must not fold BreadcrumbList under breadcrumb`);

    const courses = nodes.filter((node) => node["@type"] === "Course");
    assert.equal(courses.length, 27, `${file}: Course count`);
    for (const course of courses) {
      assert.ok(typeof course.image === "string" && course.image.startsWith("https://"), `${file}: Course image`);
      const coursePath = new URL(course.url).pathname;
      assert.ok(existsSync(`dist${coursePath}index.html`), `${file}: Course URL missing in dist: ${course.url}`);
      assert.equal("offers" in course, false, `${file}: must not fabricate offers`);
      assert.equal("aggregateRating" in course, false, `${file}: must not fabricate aggregateRating`);
    }

    const breadcrumb = nodes.find((node) => node["@type"] === "BreadcrumbList");
    assert.equal(breadcrumb.itemListElement.length, 2, `${file}: BreadcrumbList length`);
  }
});

test("trainingPageJsonLd emits DefinedTerm from title/intro and localizes EN breadcrumbs", () => {
  const enPath = "/en/trainings/pelatihan-auditor-internal-cgmp/";
  const enUrl = new URL(enPath, siteSettings.url).toString();
  const enEntities = trainingPageJsonLd({
    name: "cGMP Internal Auditor Training",
    description: "cGMP Internal Auditor Training is a learning program.",
    metaDescription: "Learn cGMP internal auditing.",
    path: enPath,
    lang: "en",
    blocks: [],
  });

  const term = enEntities.find((node) => node["@type"] === "DefinedTerm");
  assert.ok(term);
  assert.equal(term["@id"], `${enUrl}#defined-term`);
  assert.equal(term.name, "cGMP Internal Auditor Training");
  assert.equal(term.description, "cGMP Internal Auditor Training is a learning program.");
  assert.equal(term.url, enUrl);
  assert.equal("inDefinedTermSet" in term, false);

  const page = enEntities.find((node) => node["@type"] === "WebPage");
  assert.equal(page.inLanguage, "en");
  assert.equal("mainEntity" in page, false);
  assert.equal("about" in page, false);
  assert.equal("breadcrumb" in page, false);

  const breadcrumb = enEntities.find((node) => node["@type"] === "BreadcrumbList");
  assert.equal(breadcrumb.itemListElement[0].name, "Home");
  assert.equal(breadcrumb.itemListElement[0].item, new URL("/en/", siteSettings.url).toString());
  assert.equal(breadcrumb.itemListElement[1].name, "Trainings");
  assert.equal(breadcrumb.itemListElement[1].item, new URL("/en/trainings/", siteSettings.url).toString());
  assert.equal(breadcrumb.itemListElement[2].item, enUrl);

  const idEntities = trainingPageJsonLd({
    name: "Pelatihan Auditor Internal cGMP",
    description: "Pelatihan Auditor Internal cGMP adalah program pelatihan.",
    path: "/trainings/pelatihan-auditor-internal-cgmp/",
    lang: "id",
    blocks: [],
  });
  const idTerm = idEntities.find((node) => node["@type"] === "DefinedTerm");
  assert.equal("inDefinedTermSet" in idTerm, false);
});

test("built cGMP training pages emit DefinedTerm, Course, FAQPage, HowTo, CourseInstance, and localized BreadcrumbList", () => {
  const cases = [
    { file: "dist/trainings/pelatihan-auditor-internal-cgmp/index.html", lang: "id", trainingsCrumb: "Pelatihan" },
    { file: "dist/en/trainings/pelatihan-auditor-internal-cgmp/index.html", lang: "en", trainingsCrumb: "Trainings" },
  ];

  for (const { file, lang, trainingsCrumb } of cases) {
    const html = readFileSync(file, "utf8");
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical, `${file}: missing canonical`);

    const ldRaw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(ldRaw, `${file}: missing JSON-LD`);
    const nodes = JSON.parse(ldRaw)["@graph"];

    const course = nodes.find((node) => node["@type"] === "Course");
    assert.ok(course, `${file}: missing Course`);
    assert.equal(course.inLanguage, lang, `${file}: Course inLanguage`);

    const term = nodes.find((node) => node["@type"] === "DefinedTerm");
    assert.ok(term, `${file}: missing DefinedTerm`);
    assert.equal(term["@id"], `${canonical}#defined-term`, `${file}: DefinedTerm @id`);
    assert.ok(term.name && term.description, `${file}: DefinedTerm name/description`);
    assert.equal("inDefinedTermSet" in term, false, `${file}: DefinedTerm must omit inDefinedTermSet`);
    assert.equal(nodes.some((node) => node["@type"] === "DefinedTermSet"), false, `${file}: must not emit DefinedTermSet`);

    const page = nodes.find((node) => node["@type"] === "WebPage");
    assert.equal("mainEntity" in page, false, `${file}: WebPage must not fold Course under mainEntity`);
    assert.equal("about" in page, false, `${file}: WebPage must not nest DefinedTerm under about`);
    assert.equal("breadcrumb" in page, false, `${file}: WebPage must not nest BreadcrumbList under breadcrumb`);

    assert.equal(nodes.some((node) => "@context" in node), false, `${file}: nested @context inside @graph`);

    const faq = nodes.find((node) => node["@type"] === "FAQPage");
    assert.ok(faq, `${file}: missing FAQPage`);
    const howTo = nodes.find((node) => node["@type"] === "HowTo");
    assert.ok(howTo, `${file}: missing HowTo`);
    assert.equal(howTo.step.length, 6, `${file}: HowTo step count`);
    const partIds = new Set((page.hasPart ?? []).map((part) => part["@id"]));
    assert.equal(partIds.has(faq["@id"]), false, `${file}: FAQPage must be top-level, not inside WebPage.hasPart`);
    assert.equal(partIds.has(howTo["@id"]), false, `${file}: HowTo must be top-level, not inside WebPage.hasPart`);

    const instances = nodes.filter((node) => node["@type"] === "CourseInstance");
    assert.equal(instances.length, 2, `${file}: CourseInstance count`);
    for (const instance of instances) {
      assert.equal(instance.location?.name, "IPSI Training Center 2", `${file}: CourseInstance venue`);
    }

    assert.equal(nodes.some((node) => node["@type"] === "Event"), false, `${file}: must not emit 404 Event nodes`);

    const breadcrumb = nodes.find((node) => node["@type"] === "BreadcrumbList");
    assert.equal(breadcrumb.itemListElement.length, 3, `${file}: BreadcrumbList length`);
    assert.equal(breadcrumb.itemListElement[1].name, trainingsCrumb, `${file}: trainings breadcrumb label`);
  }
});
