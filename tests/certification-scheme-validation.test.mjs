import assert from "node:assert/strict";
import test from "node:test";
import { certificationSchemes } from "../src/data/certification-schemes.ts";
import { validateCertificationSchemes } from "../src/lib/certification-scheme-validation.ts";

const categorySlugs = [
  "quality-management", "environmental-management", "occupational-health-safety",
  "information-security-and-it", "food-safety", "energy-management",
  "governance-and-anti-bribery", "business-continuity", "medical-device-quality",
  "privacy-information-management", "artificial-intelligence-management",
];

const publishedIds = {
  "iso-9001": [2, 9],
  "iso-14001": [3, 4],
  "iso-45001": [6, 10],
  "iso-iec-27001": [7, 12],
  "iso-iec-20000-1": [24, 25],
  "iso-22000": [14, 15],
  "iso-50001": [8, 11],
  "iso-37001": [18, 19],
  "iso-22301": [20, 21],
  "iso-13485": [22, 23],
  "iso-iec-27701": [26, 27],
  "iso-iec-42001": [28, 29],
};

test("catalog separates planned approval from published service content", () => {
  assert.equal(certificationSchemes.length, 12);
  for (const scheme of certificationSchemes) {
    assert.equal(scheme.status, "planned");
    assert.equal(scheme.edition, null);
    assert.equal(scheme.serviceContent, "published");
    assert.deepEqual(scheme.serviceIds, publishedIds[scheme.id]);
    assert.doesNotMatch(scheme.verificationNote, /before publication/i);
  }
  assert.deepEqual(validateCertificationSchemes(certificationSchemes, categorySlugs), []);
});

test("rejects unknown service content state", () => {
  const diagnostics = validateCertificationSchemes(
    [{ ...certificationSchemes[0], serviceContent: "live" }],
    categorySlugs,
  );
  assert.ok(diagnostics.some((item) => item.rule === "SCHEME-005"));
});

test("requires a unique bilingual id pair for published content", () => {
  const base = certificationSchemes[0];
  for (const serviceIds of [[], [2, 2], [2, 0]]) {
    const diagnostics = validateCertificationSchemes(
      [{ ...base, serviceIds }],
      categorySlugs,
    );
    assert.ok(diagnostics.some((item) => item.rule === "SCHEME-006"));
  }
  const planned = validateCertificationSchemes(
    [{ ...base, serviceContent: "planned", serviceIds: [2, 9] }],
    categorySlugs,
  );
  assert.ok(planned.some((item) => item.rule === "SCHEME-006"));
});

test("rejects unknown category references", () => {
  const diagnostics = validateCertificationSchemes(
    [{ ...certificationSchemes[0], categorySlug: "missing-category" }],
    categorySlugs,
  );
  assert.ok(diagnostics.some((item) => item.rule === "SCHEME-003"));
});

test("active schemes require a verified edition", () => {
  const diagnostics = validateCertificationSchemes(
    [{ ...certificationSchemes[0], status: "active", edition: null }],
    categorySlugs,
  );
  assert.ok(diagnostics.some((item) => item.rule === "SCHEME-004"));
});

test("rejects duplicate identifiers and designations", () => {
  const scheme = { ...certificationSchemes[0] };
  const diagnostics = validateCertificationSchemes([scheme, scheme], categorySlugs);
  assert.ok(diagnostics.some((item) => item.rule === "SCHEME-001"));
  assert.ok(diagnostics.some((item) => item.rule === "SCHEME-002"));
});
