import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = await readFile(
  new URL("../src/components/MainMenuHero.astro", import.meta.url),
  "utf8",
);
const servicesPage = await readFile(
  new URL("../src/pages/services/index.astro", import.meta.url),
  "utf8",
);

test("services hero uses the same navy surface as the homepage hero", () => {
  assert.match(source, /const isElevated = isHome \|\| isServices \|\| isCsms \|\| isTrainings \|\| isSchedules \|\| isArticles \|\| isAbout;/);
  assert.doesNotMatch(source, /bg-\[#f1f5ff\]/);
  assert.doesNotMatch(source, /border-\[#dce7fb\]/);
  assert.match(source, /isElevated[\s\S]*?bg-brand-navy/);
});

test("elevated heroes keep readable light text and the shared content container", () => {
  assert.match(source, /isElevated[\s\S]*?text-white/);
  assert.match(source, /isElevated[\s\S]*?text-blue-100\/90/);
  assert.match(source, /max-w-\[var\(--content-wide\)\]/);
  assert.match(source, /px-\[var\(--page-gutter\)\]/);
});

test("services hero is a direct child of the layout fullBleed slot", () => {
  const layoutStart = servicesPage.indexOf("<WidePageLayout");
  const heroStart = servicesPage.indexOf('<PageHero slot="fullBleed"', layoutStart);
  const contentStart = servicesPage.indexOf('<div class="w-full">', layoutStart);
  assert.ok(layoutStart >= 0, "WidePageLayout is missing");
  assert.ok(heroStart > layoutStart, "hero is missing from the layout");
  assert.ok(contentStart > heroStart, "hero must render before the landing content container");
});

test("services hero text slider keeps one H1 and gives H2 slides identical heading scale", async () => {
  const servicesEntry = await readFile(
    new URL("../src/content/pages/0021-halaman-services.md", import.meta.url),
    "utf8",
  );
  const pageHero = await readFile(
    new URL("../src/components/page/PageHero.astro", import.meta.url),
    "utf8",
  );
  assert.ok(
    servicesEntry.includes(
      "Sertifikasi ISO adalah pengakuan tertulis dari lembaga sertifikasi independen bahwa sistem manajemen, layanan, atau produk organisasi telah memenuhi standar internasional dari International Organization for Standardization (ISO).",
    ),
    "services entry must use the exact requested ISO certification intro paragraph",
  );
  assert.match(servicesEntry, /slides:\s*\n\s+- eyebrow:/);
  assert.match(pageHero, /slides=\{block\.slides\}/);
  assert.match(source, /heroSlideHeadingClass[\s\S]*?text-brand-red/);
  assert.match(source, /heroSlideDescriptionClass[\s\S]*?text-brand-deepblue/);
  assert.match(source, /<HeadingTag id="main-menu-hero-title" class=\{heroSlideHeadingClass\}>\{slide\.title\}<\/HeadingTag>/);
  assert.match(source, /<h2 class=\{heroSlideHeadingClass\}>\{slide\.title\}<\/h2>/);
  assert.match(source, /data-hero-text-slider/);
});
