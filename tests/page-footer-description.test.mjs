import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { footerFeaturedServices, siteSettings } from "../src/site.ts";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("footer templates use the company name and avoid repeated subject prefixes", () => {
  assert.equal(
    siteSettings.footer.serviceDescription("Sertifikasi Sistem Manajemen Mutu ISO 9001:2026", "id"),
    "PT. Inti Prima Sertifikasi menyediakan jasa sertifikasi Sistem Manajemen Mutu ISO 9001:2026.",
  );
  assert.equal(
    siteSettings.footer.serviceDescription("ISO 9001:2026 Quality Management System Certification", "en"),
    "PT. Inti Prima Sertifikasi provides certification services for ISO 9001:2026 Quality Management System Certification.",
  );
  assert.equal(
    siteSettings.footer.trainingDescription("Pelatihan Auditor Internal ISO 45001", "id"),
    "PT. Inti Prima Sertifikasi melayani pelatihan Auditor Internal ISO 45001.",
  );
  assert.equal(
    siteSettings.footer.trainingDescription("ISO 45001 Internal Auditor Training", "en"),
    "PT. Inti Prima Sertifikasi provides training on ISO 45001 Internal Auditor Training.",
  );
});

test("SiteFooter accepts a description prop and falls back to the localized site description", async () => {
  const source = await read("../src/components/SiteFooter.astro");
  assert.match(source, /description\?: string/);
  assert.match(source, /description \?\? siteSettings\.ui\.footerDescription\[ui\]/);
  assert.match(source, /\{footerDescription\}/);
  assert.equal(
    siteSettings.ui.footerDescription.id,
    "PT. Inti Prima Sertifikasi melayani jasa TNV Certification secara profesional dan kredibel.",
  );
  assert.equal(
    siteSettings.ui.footerDescription.en,
    "PT. Inti Prima Sertifikasi provides professional and credible TNV Certification services.",
  );
});

test("Layout forwards footerDescription to SiteFooter", async () => {
  const source = await read("../src/layouts/Layout.astro");
  assert.match(source, /footerDescription/);
  assert.match(source, /<SiteFooter[^>]*description=\{footerDescription\}/);
});

test("detail layouts accept and forward footerDescription", async () => {
  for (const path of ["../src/layouts/ServiceLayout.astro", "../src/layouts/TrainingLayout.astro"]) {
    const source = await read(path);
    assert.match(source, /footerDescription\?: string/, path);
    assert.match(source, /footerDescription=\{footerDescription\}/, path);
  }
});

test("service and training detail pages set footerDescription from the site templates", async () => {
  const service = await read("../src/pages/services/[slug].astro");
  assert.match(service, /siteSettings\.footer\.serviceDescription\(service\.data\.title, lang\)/);
  assert.match(service, /footerDescription=\{footerDescription\}/);

  const training = await read("../src/pages/trainings/[slug].astro");
  assert.match(training, /siteSettings\.footer\.trainingDescription\(training\.data\.title, lang\)/);
  assert.match(training, /footerDescription=\{footerDescription\}/);
});

test("SiteFooter renders featured services, SSOT contact details, and logo without breaking dynamic footerDescription", async () => {
  const source = await read("../src/components/SiteFooter.astro");
  assert.match(source, /footerFeaturedServices/);
  assert.match(source, /organization\.contact/);
  assert.match(source, /organization\.logo\.url/);
  assert.doesNotMatch(source, /data-page-image/);
  assert.doesNotMatch(source, /WTC 3|tnvcertification25@gmail\.com|\+62 822/);
  assert.equal(footerFeaturedServices.length, 6);
  for (const item of footerFeaturedServices) {
    assert.ok(item.href.startsWith("/services/"));
    assert.ok(item.hrefEn.startsWith("/en/services/"));
    assert.ok(item.label && item.labelEn);
  }
});
