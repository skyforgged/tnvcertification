import assert from "node:assert/strict";
import test from "node:test";
import { pageJsonLdGraph, scheduleCollectionPageJsonLd } from "../src/lib/structured-data.ts";
import { siteSettings } from "../src/site.ts";

const hubPath = "/schedules/jadwal-pelatihan-auditor-internal-cgmp/";
const hubUrl = new URL(hubPath, siteSettings.url).toString();
const yearPath = "/schedules/jadwal-pelatihan-auditor-internal-cgmp/2027/";
const yearUrl = new URL(yearPath, siteSettings.url).toString();
const trainingPath = "/trainings/pelatihan-auditor-internal-cgmp/";
const trainingUrl = new URL(trainingPath, siteSettings.url).toString();

test("schedule hub graph emits CollectionPage, ItemList of years, HowTo, FAQPage, WebPageElement, and BreadcrumbList", () => {
  const graph = pageJsonLdGraph(scheduleCollectionPageJsonLd({
    name: "Jadwal Pelatihan Auditor Internal cGMP",
    description: "Jadwal Pelatihan Auditor Internal cGMP adalah halaman panduan keikutsertaan peserta.",
    metaDescription: "Panduan pendaftaran dan pilihan tahun Pelatihan Auditor Internal cGMP.",
    path: hubPath,
    image: "/images/schedules/jadwal-pelatihan-auditor-internal-cgmp-2027-01-27.webp",
    lang: "id",
    breadcrumbs: [
      { label: "Beranda", href: "/" },
      { label: "Jadwal", href: "/schedules/" },
      { label: "Pelatihan Auditor Internal cGMP" },
    ],
    training: { name: "Pelatihan Auditor Internal cGMP", path: trainingPath },
    yearLinks: [{ name: "Jadwal 2027", path: yearPath, description: "2 sesi · 4 hari" }],
    blocks: [
      {
        type: "content-section",
        id: "syarat-peserta",
        title: "Syarat peserta",
        description: "Data pendaftaran yang perlu disiapkan.",
      },
      {
        type: "howto",
        id: "alur-pendaftaran",
        title: "Alur pendaftaran",
        steps: [{ title: "Pilih sesi", description: "Pilih tanggal dan catat ID event." }],
      },
      {
        type: "faq",
        id: "faq-jadwal",
        items: [{ question: "Apakah wajib berpengalaman?", answer: "Tidak wajib." }],
      },
    ],
  }));

  const nodes = graph["@graph"];
  assert.ok(nodes.some((node) => node["@type"] === "Organization"));

  const page = nodes.find((node) => node["@type"] === "CollectionPage");
  assert.equal(page["@id"], `${hubUrl}#webpage`);
  assert.equal(page.description, "Panduan pendaftaran dan pilihan tahun Pelatihan Auditor Internal cGMP.");
  assert.deepEqual(page.about, { "@id": `${trainingUrl}#course` });
  assert.deepEqual(page.mainEntity, { "@id": `${hubUrl}#itemlist` });
  assert.deepEqual(page.hasPart, [{ "@id": `${hubUrl}#syarat-peserta` }]);

  const list = nodes.find((node) => node["@type"] === "ItemList");
  assert.equal(list.itemListElement.length, 1);
  assert.equal(list.itemListElement[0].item.url, yearUrl);

  assert.ok(nodes.some((node) => node["@type"] === "WebPageElement" && node["@id"] === `${hubUrl}#syarat-peserta`));
  assert.ok(nodes.some((node) => node["@type"] === "HowTo" && node["@id"] === `${hubUrl}#alur-pendaftaran`));
  assert.ok(nodes.some((node) => node["@type"] === "FAQPage" && node["@id"] === `${hubUrl}#faq-jadwal`));

  const breadcrumb = nodes.find((node) => node["@type"] === "BreadcrumbList");
  assert.equal(breadcrumb.itemListElement.length, 3);
  assert.equal(breadcrumb.itemListElement[2].item, hubUrl);
});

test("annual schedule graph emits factual Event nodes without fabricating omitted mode, location, or offers", () => {
  const entities = scheduleCollectionPageJsonLd({
    name: "Jadwal Pelatihan Auditor Internal cGMP 2027",
    description: "Jadwal Pelatihan Auditor Internal cGMP 2027 adalah kalender operasional sesi empat hari.",
    path: yearPath,
    lang: "id",
    breadcrumbs: [
      { label: "Beranda", href: "/" },
      { label: "Jadwal", href: "/schedules/" },
      { label: "Jadwal Pelatihan Auditor Internal cGMP", href: hubPath },
      { label: "2027" },
    ],
    training: { name: "Pelatihan Auditor Internal cGMP", path: trainingPath },
    blocks: [],
    schedules: [
      {
        id: 2027001,
        slug: "jadwal-cgmp-2027-01-04",
        startDate: "2027-01-04",
        endDate: "2027-01-07",
      },
      {
        id: 2027002,
        slug: "jadwal-cgmp-2027-07-26",
        startDate: "2027-07-26",
        endDate: "2027-07-29",
        locationType: "offline",
        price: 5000000,
        currency: "IDR",
      },
    ],
  });

  const events = entities.filter((node) => node["@type"] === "Event");
  assert.equal(events.length, 2);

  const dateOnly = events.find((node) => node["@id"] === `${yearUrl}#event-2027001`);
  assert.equal(dateOnly.startDate, "2027-01-04");
  assert.equal(dateOnly.endDate, "2027-01-07");
  assert.deepEqual(dateOnly.about, { "@id": `${trainingUrl}#course` });
  assert.equal("eventAttendanceMode" in dateOnly, false);
  assert.equal("location" in dateOnly, false);
  assert.equal("offers" in dateOnly, false);

  const full = events.find((node) => node["@id"] === `${yearUrl}#event-2027002`);
  assert.equal(full.eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode");
  assert.equal(full.location.name, "IPSI Training Center");
  assert.deepEqual(full.offers, {
    "@type": "Offer",
    price: 5000000,
    priceCurrency: "IDR",
    url: yearUrl,
  });

  const list = entities.find((node) => node["@type"] === "ItemList");
  assert.deepEqual(list.itemListElement[0].item, { "@id": `${yearUrl}#event-2027001` });
  assert.deepEqual(list.itemListElement[1].item, { "@id": `${yearUrl}#event-2027002` });
});
