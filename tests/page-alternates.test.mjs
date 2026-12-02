import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

for (const [path, slug] of [
  ["src/pages/schedules/index.astro", "schedules"],
  ["src/pages/trainings/index.astro", "trainings"],
  ["src/pages/articles/index.astro", "articles"],
]) {
  test(`${path} declares reciprocal alternates`, async () => {
    const code = await source(path);
    assert.match(code, new RegExp(`alternates=\\{pageAlternates\\("${slug}"\\)\\}`));
  });
}

for (const path of ["src/pages/services/[slug].astro", "src/pages/en/services/[slug].astro"]) {
  test(`${path} declares service alternates`, async () => {
    const code = await source(path);
    assert.match(code, /serviceAlternates\(/);
    assert.match(code, /alternates=\{alternates\}/);
  });
}
