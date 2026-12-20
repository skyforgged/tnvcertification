import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { resolveTrainingVenue, shouldShowTrainingVenue, trainingVenueLabel } from "../src/data/training-venues.ts";
import { trainingVenuePlacesJsonLd } from "../src/lib/structured-data.ts";
import { trainingVenueIds, trainingVenues } from "../src/site.ts";

test("venue 2 is stored in site.ts with the Taman Semanan address", () => {
  assert.equal(trainingVenues["ipsi-training-center-2"].name, "IPSI Training Center 2");
  assert.equal(trainingVenues["ipsi-training-center-2"].address.street,
    "Apartemen Taman Semanan Indah, Tower Anggrek, Lantai 2 unit 3, Jl. Taman Semanan Raya, Duri Kosambi");
  assert.equal(trainingVenues["ipsi-training-center-2"].address.city, "Jakarta Barat");
  assert.equal(trainingVenues["ipsi-training-center-2"].address.province, "DKI Jakarta");
  assert.equal(trainingVenues["ipsi-training-center-2"].address.postalCode, "11750");
  assert.equal(trainingVenues["ipsi-training-center-2"].address.countryCode, "ID");
});

test("resolver defaults to venue 1 and resolves venue 2 by id", () => {
  assert.equal(resolveTrainingVenue().id, "ipsi-training-center");
  assert.equal(resolveTrainingVenue("ipsi-training-center-2").id, "ipsi-training-center-2");
  assert.deepEqual([...trainingVenueIds], ["ipsi-training-center", "ipsi-training-center-2"]);
});

test("venue label uses city and province for both configured venues", () => {
  assert.equal(trainingVenueLabel(), "IPSI Training Center, Jakarta Selatan, DKI Jakarta");
  assert.equal(trainingVenueLabel("ipsi-training-center-2"), "IPSI Training Center 2, Jakarta Barat, DKI Jakarta");
});

test("venue line is hidden only for online schedules", () => {
  assert.equal(shouldShowTrainingVenue("online"), false);
  assert.equal(shouldShowTrainingVenue("offline"), true);
  assert.equal(shouldShowTrainingVenue("hybrid"), true);
  assert.equal(shouldShowTrainingVenue(), true);
});

test("trainingVenuePlacesJsonLd emits top-level Place nodes for both configured venues", () => {
  const url = "https://www.tnv-certification.com/about-us/";
  const places = trainingVenuePlacesJsonLd(url);
  assert.equal(places.length, 2);
  assert.deepEqual(
    places.map((p) => ({ type: p["@type"], id: p["@id"], name: p.name })),
    [
      { type: "Place", id: `${url}#venue-ipsi-training-center`, name: "IPSI Training Center" },
      { type: "Place", id: `${url}#venue-ipsi-training-center-2`, name: "IPSI Training Center 2" },
    ],
  );
  assert.deepEqual(places[0].address, {
    "@type": "PostalAddress",
    streetAddress: "WTC 3, Lantai 20 R30, Jl. Jendral Sudirman Kav. 29–31",
    addressLocality: "Jakarta Selatan",
    addressRegion: "DKI Jakarta",
    postalCode: "12920",
    addressCountry: "ID",
  });
  assert.deepEqual(places[1].address, {
    "@type": "PostalAddress",
    streetAddress: "Apartemen Taman Semanan Indah, Tower Anggrek, Lantai 2 unit 3, Jl. Taman Semanan Raya, Duri Kosambi",
    addressLocality: "Jakarta Barat",
    addressRegion: "DKI Jakarta",
    postalCode: "11750",
    addressCountry: "ID",
  });
});

test("built About pages display both training venues visibly and in top-level JSON-LD", () => {
  const cases = [
    {
      file: "dist/about-us/index.html",
      url: "https://www.tnv-certification.com/about-us/",
      heading: "Lokasi pelatihan",
      forbidden: "Training venues",
    },
    {
      file: "dist/en/about-us/index.html",
      url: "https://www.tnv-certification.com/en/about-us/",
      heading: "Training venues",
      forbidden: "Lokasi pelatihan",
    },
  ];

  for (const { file, url, heading, forbidden } of cases) {
    const html = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    assert.ok(html.includes(`id="venue-ipsi-training-center"`), `${file}: missing venue 1 anchor`);
    assert.ok(html.includes(`id="venue-ipsi-training-center-2"`), `${file}: missing venue 2 anchor`);
    assert.ok(html.includes(heading), `${file}: missing heading ${heading}`);
    assert.ok(!html.includes(forbidden), `${file}: leaked heading ${forbidden}`);
    assert.ok(html.includes("IPSI Training Center 2"), `${file}: missing venue 2 name`);
    assert.ok(html.includes("Apartemen Taman Semanan Indah"), `${file}: missing venue 2 street`);
    assert.ok(html.includes("Jakarta Barat"), `${file}: missing venue 2 city`);
    assert.ok(html.includes("11750"), `${file}: missing venue 2 postal code`);

    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(match, `${file}: missing JSON-LD`);
    const data = JSON.parse(match[1]);
    const places = (data["@graph"] ?? []).filter((node) => node["@type"] === "Place");
    assert.equal(places.length, 2, `${file}: expected 2 top-level Place nodes`);
    assert.deepEqual(
      places.map((p) => p["@id"]),
      [`${url}#venue-ipsi-training-center`, `${url}#venue-ipsi-training-center-2`],
    );
    assert.equal(places[1].name, "IPSI Training Center 2");
    assert.equal(places[1].address.postalCode, "11750");
  }
});
