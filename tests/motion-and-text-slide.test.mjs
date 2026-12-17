import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { siteSettings } from "../src/site.ts";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const css = await read("src/styles/global.css");
const hero = await read("src/components/MainMenuHero.astro");
const layout = await read("src/layouts/Layout.astro");

test("global CSS defines hero entrance, text sliders, and progressive scroll reveal with reduced-motion fallbacks", () => {
  for (const selector of [
    ".hero-enter",
    ".hero-marquee",
    ".hero-marquee-track",
    ".text-rotator",
    ".text-rotator-track",
    "html.motion-ready [data-reveal]",
    'html.motion-ready [data-reveal="visible"]',
  ]) {
    assert.ok(css.includes(selector), `missing CSS selector ${selector}`);
  }
  const reducedIdx = css.lastIndexOf("@media (prefers-reduced-motion: reduce)");
  assert.ok(reducedIdx > 0, "missing reduced-motion block for motion utilities");
  const reducedBlock = css.slice(reducedIdx);
  for (const selector of [".hero-enter", ".hero-marquee-track", ".text-rotator-track", "html.motion-ready [data-reveal]"]) {
    assert.ok(reducedBlock.includes(selector), `missing reduced-motion fallback for ${selector}`);
  }
});

test("MainMenuHero renders accessible marquee and rotating highlight text from siteSettings SSOT", () => {
  assert.match(hero, /hero-marquee/);
  assert.match(hero, /aria-hidden="true" class="hero-marquee-track/);
  assert.match(hero, /siteSettings\.ui\.heroStrip\[lang\]/);
  assert.match(hero, /siteSettings\.ui\.heroRotator\[lang\]/);
  assert.match(hero, /class="sr-only"[\s\S]*?heroRotator\[lang\]/);
  assert.match(hero, /aria-hidden="true" class="text-rotator/);
});

test("Layout scroll-reveal script respects prefers-reduced-motion and progressive enhancement", () => {
  assert.match(layout, /prefers-reduced-motion: reduce/);
  assert.match(layout, /IntersectionObserver/);
  assert.match(layout, /document\.documentElement\.classList\.add\("motion-ready"\)/);
});

test("heroStrip and heroRotator provide bilingual factual copy without consultation wording", () => {
  for (const lang of ["id", "en"]) {
    assert.ok(siteSettings.ui.heroStrip[lang].length >= 6, `heroStrip.${lang} too short`);
    assert.equal(siteSettings.ui.heroRotator[lang].length, 4, `heroRotator.${lang} must have 4 lines to match 5-step CSS keyframes`);
    const combined = [...siteSettings.ui.heroStrip[lang], ...siteSettings.ui.heroRotator[lang]].join(" ");
    assert.doesNotMatch(combined, /konsult|consult/i);
  }
});
