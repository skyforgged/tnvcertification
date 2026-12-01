import assert from "node:assert/strict";
import test from "node:test";
import { resolveTrainingVenue, shouldShowTrainingVenue, trainingVenueLabel } from "../src/data/training-venues.ts";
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
