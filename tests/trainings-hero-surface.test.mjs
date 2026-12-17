import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const hero = await read("../src/components/MainMenuHero.astro");
const pageHero = await read("../src/components/page/PageHero.astro");
const indexRoute = await read("../src/pages/trainings/index.astro");
const trainingLayout = await read("../src/layouts/TrainingLayout.astro");

test("trainings hero uses the elevated navy surface", () => {
  assert.match(hero, /const isTrainings = variant === "trainings";/);
  assert.match(hero, /const isElevated = isHome \|\| isServices \|\| isCsms \|\| isTrainings \|\| isSchedules \|\| isArticles \|\| isAbout;/);
  assert.match(hero, /isServices \|\| isCsms \|\| isTrainings/);
});

test("page hero forwards the trainings variant without extra CTA", () => {
  assert.match(pageHero, /isTrainings = false/);
  assert.match(pageHero, /isTrainings \? "trainings"/);
  assert.doesNotMatch(pageHero, /\{isTrainings[\s\S]*?ButtonLink/);
});

test("trainings index renders its hero in the layout fullBleed slot", () => {
  assert.match(indexRoute, /<PageHero slot="fullBleed"[\s\S]*?isTrainings \/>/);
});

test("training detail keeps breadcrumbs above a fullBleed hero", () => {
  const fragmentStart = trainingLayout.indexOf('<Fragment slot="fullBleed">');
  const breadcrumbStart = trainingLayout.indexOf("<Breadcrumbs", fragmentStart);
  const heroStart = trainingLayout.indexOf("<PageHero", fragmentStart);
  const articleStart = trainingLayout.indexOf("<Container as=\"article\"", fragmentStart);
  assert.ok(fragmentStart >= 0, "fullBleed slot is missing");
  assert.ok(breadcrumbStart > fragmentStart, "breadcrumbs are missing from the fullBleed slot");
  assert.ok(heroStart > breadcrumbStart, "hero must follow breadcrumbs");
  assert.ok(articleStart > heroStart, "hero must render before the article content");
});

test("trainings index hero defines 6 text slides with one H1", async () => {
  const trainingsEntry = await read("../src/content/pages/0023-halaman-trainings.md");
  assert.ok(
    trainingsEntry.includes(
      "Pelatihan ISO adalah program edukasi atau pembekalan yang mengajarkan konsep, persyaratan, cara penerapan, dan evaluasi standar dari Organisasi Internasional untuk Standardisasi (ISO) kepada individu maupun tim perusahaan.",
    ),
  );
  for (const title of [
    "Awareness / Foundation",
    "Implementation",
    "Internal Auditor",
    "Lead Auditor",
    "Integrated Management System (IMS)",
  ]) {
    assert.ok(trainingsEntry.includes(`title: "${title}"`), `missing slide ${title}`);
  }
});
