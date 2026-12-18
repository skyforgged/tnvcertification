import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { parse as parseYaml } from "yaml";
import { groupServicesForBento, serviceGroupDefinitions } from "../src/lib/service-groups.ts";

const servicesDir = new URL("../src/content/services/", import.meta.url);
const files = (await readdir(servicesDir)).filter((name) => name.endsWith(".md")).sort();

async function loadPublished(lang) {
  const items = [];
  for (const file of files) {
    const raw = await readFile(new URL(file, servicesDir), "utf8");
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) continue;
    const data = parseYaml(match[1]);
    if (data.draft === true || data.lang !== lang) continue;
    items.push({
      id: data.id,
      translationKey: data.translationKey,
      title: data.title,
      description: data.intro,
      href: lang === "en" ? `/en/services/${data.slug}/` : `/services/${data.slug}/`,
      category: data.category,
    });
  }
  return items;
}

for (const lang of ["id", "en"]) {
  const expectedCount = lang === "id" ? 18 : 20;
  const expectedGroupSizes = lang === "id" ? [5, 4, 4, 5] : [5, 4, 4, 5, 2];
  test(`all ${expectedCount} published ${lang} services map cleanly into canonical Bento groups without loss or fallback`, async () => {
    const items = await loadPublished(lang);
    assert.equal(items.length, expectedCount, `expected ${expectedCount} published ${lang} services`);
    const groups = groupServicesForBento(items, lang);
    assert.equal(groups.length, expectedGroupSizes.length, "expected only non-empty canonical Bento groups");
    assert.deepEqual(
      groups.map((group) => group.items.length),
      expectedGroupSizes,
      "Bento group sizes must match the current published layout",
    );
    const totalGrouped = groups.reduce((sum, group) => sum + group.items.length, 0);
    assert.equal(totalGrouped, items.length);
    assert.equal(groups.some((group) => group.id === "bento-layanan-lainnya"), false);
  });
}

test("unmapped future services fall back safely into an extra Bento group instead of disappearing", () => {
  const groups = groupServicesForBento(
    [
      {
        id: 999,
        translationKey: "service-future-standard",
        title: "Future Standard",
        description: "Future Standard is an example.",
        href: "/services/future-standard/",
      },
    ],
    "id",
  );
  assert.equal(groups.length, 1);
  assert.equal(groups[0].id, "bento-layanan-lainnya");
  assert.equal(groups[0].items.length, 1);
});

test("Bento group metadata avoids prohibited consultation wording", () => {
  for (const def of serviceGroupDefinitions) {
    const text = `${def.title.id} ${def.title.en} ${def.description.id} ${def.description.en}`;
    assert.doesNotMatch(text, /konsult|consult/i);
  }
});

test("both Indonesian and English service index routes render ServiceBentoCatalog", async () => {
  const idRoute = await readFile(new URL("../src/pages/services/index.astro", import.meta.url), "utf8");
  const enRoute = await readFile(new URL("../src/pages/en/services/index.astro", import.meta.url), "utf8");
  assert.match(idRoute, /<ServiceBentoCatalog/);
  assert.match(enRoute, /<ServiceBentoCatalog/);
});
