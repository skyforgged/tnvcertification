import assert from "node:assert/strict";
import test from "node:test";
import { pageJsonLdGraph, scheduleArchivePageJsonLd } from "../src/lib/structured-data.ts";
import { siteSettings } from "../src/site.ts";

const cgmpYearPath = "/schedules/jadwal-pelatihan-auditor-internal-cgmp/2027/";
const cgmpYearUrl = new URL(cgmpYearPath, siteSettings.url).toString();

test("ID schedule archive page 1 emits CollectionPage, ItemList, Event, DefinedTermSet, and 2-item BreadcrumbList", () => {
  const pageUrl = new URL("/schedules/", siteSettings.url).toString();
  const graph = pageJsonLdGraph(scheduleArchivePageJsonLd({
    name: "Jadwal Pelatihan ISO",
    description: "Jadwal Pelatihan ISO adalah agenda pelatihan standar internasional.",
    metaDescription: "Telusuri jadwal pelatihan ISO terbaru.",
    path: "/schedules/",
    image: "/images/jadwal-pelatihan-iso.webp",
    lang: "id",
    page: 1,
    definedTerms: [
      { title: "Jadwal Pelatihan ISO", description: "Agenda pelatihan." },
    ],
    definedTermsName: "Jadwal Pelatihan ISO",
    items: [
      {
        schedule: {
          id: 2027001,
          slug: "jadwal-cgmp-2027-01-04",
          startDate: "2027-01-04",
          endDate: "2027-01-07",
          schedulePagePath: cgmpYearPath,
        },
        training: {
          title: "Pelatihan Auditor Internal cGMP",
          path: "/trainings/pelatihan-auditor-internal-cgmp/",
          image: "/images/trainings/cgmp.webp",
        },
      },
      {
        schedule: {
          id: 2027002,
          slug: "jadwal-fssc-2027-01-11",
          startDate: "2027-01-11",
          endDate: "2027-01-14",
        },
        training: {
          title: "Pelatihan Auditor Internal FSSC 22000",
          path: "/trainings/pelatihan-auditor-internal-fssc-22000/",
        },
      },
    ],
  }));

  const nodes = graph["@graph"];
  assert.ok(nodes.some((node) => node["@type"] === "Organization"));

  const page = nodes.find((node) => node["@type"] === "CollectionPage");
  assert.equal(page["@id"], `${pageUrl}#webpage`);
  assert.equal(page.url, pageUrl);
  assert.equal(page.description, "Telusuri jadwal pelatihan ISO terbaru.");
  assert.equal(page.inLanguage, "id");
  assert.deepEqual(page.mainEntity, { "@id": `${pageUrl}#itemlist` });
  assert.deepEqual(page.breadcrumb, { "@id": `${pageUrl}#breadcrumb` });
  assert.equal(page.image, new URL("/images/jadwal-pelatihan-iso.webp", siteSettings.url).toString());

  const list = nodes.find((node) => node["@type"] === "ItemList");
  assert.equal(list["@id"], `${pageUrl}#itemlist`);
  assert.equal(list.numberOfItems, 2);
  assert.equal(list.itemListOrder, "https://schema.org/ItemListOrderAscending");
  assert.deepEqual(list.itemListElement, [
    { "@type": "ListItem", position: 1, item: { "@id": `${cgmpYearUrl}#event-2027001` } },
    { "@type": "ListItem", position: 2, item: { "@id": `${pageUrl}#event-2027002` } },
  ]);

  const cgmpEvent = nodes.find((node) => node["@id"] === `${cgmpYearUrl}#event-2027001`);
  assert.equal(cgmpEvent.url, cgmpYearUrl);
  assert.equal(cgmpEvent.inLanguage, "id");
  assert.equal(cgmpEvent.description, "Jadwal Pelatihan Auditor Internal cGMP pada 2027-01-04 hingga 2027-01-07.");
  assert.deepEqual(cgmpEvent.performer, { "@id": `${siteSettings.url}/#organization` });
  assert.equal(cgmpEvent.image, new URL("/images/trainings/cgmp.webp", siteSettings.url).toString());
  assert.deepEqual(cgmpEvent.about, {
    "@id": `${new URL("/trainings/pelatihan-auditor-internal-cgmp/", siteSettings.url).toString()}#course`,
  });

  const archiveEvent = nodes.find((node) => node["@id"] === `${pageUrl}#event-2027002`);
  assert.equal(archiveEvent.url, pageUrl);
  assert.equal("eventAttendanceMode" in archiveEvent, false);
  assert.equal("location" in archiveEvent, false);
  assert.equal("offers" in archiveEvent, false);

  const termSet = nodes.find((node) => node["@type"] === "DefinedTermSet");
  assert.equal(termSet["@id"], `${pageUrl}#schedule-defined-terms`);
  assert.equal(termSet.hasDefinedTerm.length, 1);

  const breadcrumb = nodes.find((node) => node["@type"] === "BreadcrumbList");
  assert.equal(breadcrumb.itemListElement.length, 2);
  assert.equal(breadcrumb.itemListElement[0].name, "Beranda");
  assert.equal(breadcrumb.itemListElement[1].name, "Jadwal");
  assert.equal(breadcrumb.itemListElement[1].item, pageUrl);
});

test("ID schedule archive page 2 uses self-canonical URL, 3-item breadcrumb, and no /schedules/<slug>/ URLs", () => {
  const pageUrl = new URL("/schedules/page/2/", siteSettings.url).toString();
  const entities = scheduleArchivePageJsonLd({
    name: "Jadwal Pelatihan ISO — Halaman 2",
    description: "Agenda pelatihan standar internasional.",
    path: "/schedules/page/2/",
    lang: "id",
    page: 2,
    items: [
      {
        schedule: {
          id: 2027025,
          slug: "jadwal-iso-9001-2027-07-05",
          startDate: "2027-07-05",
          endDate: "2027-07-05",
        },
        training: {
          title: "Pelatihan Auditor Internal ISO 9001",
          path: "/trainings/pelatihan-auditor-internal-iso-9001/",
        },
      },
    ],
  });

  const page = entities.find((node) => node["@type"] === "CollectionPage");
  assert.equal(page.url, pageUrl);
  assert.deepEqual(page.mainEntity, { "@id": `${pageUrl}#itemlist` });

  const event = entities.find((node) => node["@type"] === "Event");
  assert.equal(event["@id"], `${pageUrl}#event-2027025`);
  assert.equal(event.url, pageUrl);
  assert.equal(event.description, "Jadwal Pelatihan Auditor Internal ISO 9001 pada 2027-07-05.");
  assert.doesNotMatch(event.url, /jadwal-iso-9001-2027-07-05/);

  const breadcrumb = entities.find((node) => node["@type"] === "BreadcrumbList");
  assert.equal(breadcrumb.itemListElement.length, 3);
  assert.equal(breadcrumb.itemListElement[2].name, "Halaman 2");
  assert.equal(breadcrumb.itemListElement[2].item, pageUrl);
});

test("EN schedule archive localizes breadcrumbs/descriptions and ignores Indonesian schedulePagePath", () => {
  const page1Url = new URL("/en/schedules/", siteSettings.url).toString();
  const page1 = scheduleArchivePageJsonLd({
    name: "ISO Training Schedule",
    description: "Calendar of published ISO training sessions.",
    path: "/en/schedules/",
    lang: "en",
    page: 1,
    items: [
      {
        schedule: {
          id: 2027001,
          slug: "jadwal-cgmp-2027-01-04",
          startDate: "2027-01-04",
          endDate: "2027-01-07",
          schedulePagePath: cgmpYearPath,
        },
        training: {
          title: "cGMP Internal Auditor Training",
          path: "/en/trainings/pelatihan-auditor-internal-cgmp/",
        },
      },
    ],
  });

  const event = page1.find((node) => node["@type"] === "Event");
  assert.equal(event["@id"], `${page1Url}#event-2027001`);
  assert.equal(event.url, page1Url);
  assert.equal(event.inLanguage, "en");
  assert.equal(event.description, "Schedule for cGMP Internal Auditor Training from 2027-01-04 to 2027-01-07.");
  assert.deepEqual(event.about, {
    "@id": `${new URL("/en/trainings/pelatihan-auditor-internal-cgmp/", siteSettings.url).toString()}#course`,
  });

  const crumb1 = page1.find((node) => node["@type"] === "BreadcrumbList");
  assert.equal(crumb1.itemListElement.length, 2);
  assert.equal(crumb1.itemListElement[0].name, "Home");
  assert.equal(crumb1.itemListElement[0].item, new URL("/en/", siteSettings.url).toString());
  assert.equal(crumb1.itemListElement[1].name, "Schedules");
  assert.equal(crumb1.itemListElement[1].item, page1Url);

  const page2Url = new URL("/en/schedules/page/2/", siteSettings.url).toString();
  const page2 = scheduleArchivePageJsonLd({
    name: "ISO Training Schedule — Page 2",
    description: "Calendar of published ISO training sessions.",
    path: "/en/schedules/page/2/",
    lang: "en",
    page: 2,
    items: [],
  });
  const crumb2 = page2.find((node) => node["@type"] === "BreadcrumbList");
  assert.equal(crumb2.itemListElement.length, 3);
  assert.equal(crumb2.itemListElement[2].name, "Page 2");
  assert.equal(crumb2.itemListElement[2].item, page2Url);
  assert.equal(page2.some((node) => node["@type"] === "ItemList"), false);
  const collection2 = page2.find((node) => node["@type"] === "CollectionPage");
  assert.equal("mainEntity" in collection2, false);
});

test("schedule archive emits optional attendance mode, location, offers, and cancelled status only when provided", () => {
  const pageUrl = new URL("/schedules/", siteSettings.url).toString();
  const entities = scheduleArchivePageJsonLd({
    name: "Jadwal Pelatihan ISO",
    description: "Agenda pelatihan.",
    path: "/schedules/",
    lang: "id",
    page: 1,
    items: [
      {
        schedule: {
          id: 1,
          slug: "offline-session",
          startDate: "2027-02-01",
          endDate: "2027-02-04",
          locationType: "offline",
          venueId: "ipsi-training-center-2",
          price: 5500000,
          currency: "IDR",
          registrationUrl: "https://example.com/register/1",
          registrationStatus: "open",
        },
        training: { title: "Offline Course", path: "/trainings/offline-course/", image: "/images/trainings/offline.webp" },
      },
      {
        schedule: {
          id: 2,
          slug: "online-session",
          startDate: "2027-02-08",
          endDate: "2027-02-08",
          locationType: "online",
          registrationStatus: "cancelled",
        },
        training: { title: "Online Course", path: "/trainings/online-course/" },
      },
      {
        schedule: {
          id: 3,
          slug: "hybrid-session",
          startDate: "2027-02-15",
          endDate: "2027-02-17",
          locationType: "hybrid",
          price: 6000000,
          currency: "IDR",
        },
        training: { title: "Hybrid Course", path: "/trainings/hybrid-course/" },
      },
    ],
  });

  const offline = entities.find((node) => node["@id"] === `${pageUrl}#event-1`);
  assert.equal(offline.eventStatus, "https://schema.org/EventScheduled");
  assert.equal(offline.eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode");
  assert.equal(offline.location.name, "IPSI Training Center 2");
  assert.equal(offline.location.address.postalCode, "11750");
  assert.deepEqual(offline.performer, { "@id": `${siteSettings.url}/#organization` });
  assert.equal(offline.image, new URL("/images/trainings/offline.webp", siteSettings.url).toString());
  assert.deepEqual(offline.offers, {
    "@type": "Offer",
    price: 5500000,
    priceCurrency: "IDR",
    url: "https://example.com/register/1",
  });

  const online = entities.find((node) => node["@id"] === `${pageUrl}#event-2`);
  assert.equal(online.eventStatus, "https://schema.org/EventCancelled");
  assert.equal(online.eventAttendanceMode, "https://schema.org/OnlineEventAttendanceMode");
  assert.equal("location" in online, false);
  assert.equal("offers" in online, false);

  const hybrid = entities.find((node) => node["@id"] === `${pageUrl}#event-3`);
  assert.equal(hybrid.eventAttendanceMode, "https://schema.org/MixedEventAttendanceMode");
  assert.equal(hybrid.location.name, "IPSI Training Center");
  assert.equal(hybrid.offers.url, pageUrl);
});
