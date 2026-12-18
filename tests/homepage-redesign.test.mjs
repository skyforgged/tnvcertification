import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("homepage markdown entries define 5-slide TNV Certification hero, services listing, and topic-focused alt texts", async () => {
  const idHome = await read("../src/content/pages/0020-halaman-home.md");
  const enHome = await read("../src/content/pages/0035-halaman-home-en.md");

  for (const [label, source] of [["ID home", idHome], ["EN home", enHome]]) {
    assert.ok(
      source.includes("/images/home/tnv-certification-assessment-roadmap.webp"),
      `${label} must reference /images/home/tnv-certification-assessment-roadmap.webp`,
    );
    assert.ok(
      source.includes("/images/home/tnv-certification-insights.webp"),
      `${label} must reference /images/home/tnv-certification-insights.webp`,
    );
    assert.match(source, /slides:\s*\n\s+- eyebrow:/, `${label} must define hero text slides`);
    assert.match(source, /source:\s*"services"/, `${label} must define a services listing block`);
    assert.match(
      source,
      /tnv-certification-assessment-roadmap\.webp"\n\s+alt:\s*"TNV Certification\b/,
      `${label} roadmap image alt must explain the TNV Certification topic`,
    );
    assert.match(
      source,
      /tnv-certification-insights\.webp"\n\s+alt:\s*"TNV Certification\b/,
      `${label} insights image alt must explain the TNV Certification topic`,
    );
  }

  await access(new URL("../public/images/home/tnv-certification-assessment-roadmap.webp", import.meta.url));
  await access(new URL("../public/images/home/tnv-certification-insights.webp", import.meta.url));
});

test("homepage routes use fullBleedSections slot and wire all dedicated homepage components", async () => {
  const idRoute = await read("../src/pages/index.astro");
  const enRoute = await read("../src/pages/en/index.astro");
  const layout = await read("../src/layouts/Layout.astro");

  assert.match(layout, /<slot name="fullBleedSections" \/>/);
  assert.match(layout, /Astro\.slots\.has\("default"\)/);

  for (const [label, source] of [["ID route", idRoute], ["EN route", enRoute]]) {
    assert.match(source, /slot="fullBleedSections"/, `${label} must render bands inside fullBleedSections slot`);
    assert.match(source, /<HomeLinkGrid\b/, `${label} must render HomeLinkGrid`);
    assert.match(source, /<HomeRandomServicesSlider\b/, `${label} must render HomeRandomServicesSlider`);
    assert.match(source, /<HomeShowcaseSection\b/, `${label} must render HomeShowcaseSection`);
    assert.doesNotMatch(source, /<BlockRenderer\b/, `${label} must not use generic BlockRenderer`);
  }
});

test("secondary homepage visuals omit data-page-image and avoid hardcoded hex colors", async () => {
  const showcase = await read("../src/components/home/HomeShowcaseSection.astro");
  const slider = await read("../src/components/home/HomeRandomServicesSlider.astro");
  assert.match(showcase, /from "\.\.\/\.\.\/site"/);
  assert.doesNotMatch(showcase, /data-page-image/);
  assert.doesNotMatch(showcase, /\[#[0-9a-fA-F]{3,8}\]/);
  assert.doesNotMatch(slider, /data-page-image/);
  assert.doesNotMatch(slider, /\[#[0-9a-fA-F]{3,8}\]/);
  assert.match(slider, /servicePath\(\{/);
});

test("rendered homepage HTML enforces single H1, immediate intro, 5 hero slides, 5 service slides, full-width bands, and footer tagline", async () => {
  const cases = [
    {
      label: "ID homepage",
      path: "../dist/index.html",
      introPrefix: "TNV Certification adalah ",
      serviceHrefPrefix: "/services/",
      footerStatement: "PT. Inti Prima Sertifikasi melayani jasa TNV Certification secara profesional dan kredibel.",
    },
    {
      label: "EN homepage",
      path: "../dist/en/index.html",
      introPrefix: "TNV Certification is ",
      serviceHrefPrefix: "/en/services/",
      footerStatement: "PT. Inti Prima Sertifikasi provides professional and credible TNV Certification services.",
    },
  ];

  for (const item of cases) {
    const html = await read(item.path);

    const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    assert.equal(h1Matches.length, 1, `${item.label} must render exactly one <h1>`);
    const h1Text = (h1Matches[0]?.[1] ?? "").replace(/<[^>]+>/g, "").trim();
    assert.equal(h1Text, "TNV Certification", `${item.label} <h1> must equal "TNV Certification"`);

    const afterH1 = html.slice((h1Matches[0]?.index ?? 0) + (h1Matches[0]?.[0].length ?? 0));
    const nextParagraph = afterH1.match(/^\s*<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1]?.replace(/<[^>]+>/g, "").trim() ?? "";
    assert.ok(
      nextParagraph.startsWith(item.introPrefix),
      `${item.label} paragraph directly after <h1> must start with "${item.introPrefix}", got "${nextParagraph}"`,
    );

    const heroSlides = [...html.matchAll(/<div\b[^>]*\bdata-hero-slide(?:\s|>)/g)];
    assert.equal(heroSlides.length, 5, `${item.label} must render 5 hero slides`);

    const serviceSlides = [...html.matchAll(/data-service-slide="/g)];
    assert.equal(serviceSlides.length, 5, `${item.label} must render 5 initial service slides`);
    assert.ok(
      html.includes(`data-slide-link href="${item.serviceHrefPrefix}`),
      `${item.label} service slides must use canonical ${item.serviceHrefPrefix} URLs`,
    );

    assert.ok(html.includes("/images/home/tnv-certification-assessment-roadmap.webp"), `${item.label} must render roadmap image`);
    assert.ok(html.includes("/images/home/tnv-certification-insights.webp"), `${item.label} must render insights image`);
    assert.equal(
      (html.match(/\/images\/home\/tnv-certification-assessment-roadmap\.webp/g) ?? []).length,
      1,
      `${item.label} must render the roadmap image once in its full-width sticky curtain band`,
    );
    assert.equal(
      (html.match(/\/images\/home\/tnv-certification-insights\.webp/g) ?? []).length,
      1,
      `${item.label} must render the insights image once in its full-width sticky curtain band`,
    );
    assert.ok(html.includes("home-fullwidth-image-section"), `${item.label} must render full-width image sections`);
    assert.equal((html.match(/data-parallax=/g) ?? []).length, 0, `${item.label} must not use image-level parallax`);
    assert.equal((html.match(/<section\b[^>]*\bdata-sticky-curtain\b/g) ?? []).length, 2, `${item.label} must render two sticky curtain sections`);
    assert.equal((html.match(/class="home-parallax-group\b/g) ?? []).length, 2, `${item.label} must isolate each sticky curtain pair in its own parallax group`);
    assert.ok(html.includes("home-curtain-cover"), `${item.label} must cover sticky curtain sections with elevated solid bands`);

    const footerMatch = html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] ?? "";
    assert.ok(
      footerMatch.includes(item.footerStatement),
      `${item.label} footer must include institutional statement`,
    );
  }
});
