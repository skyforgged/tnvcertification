import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { globSync } from "tinyglobby";
import { parse as parseYaml } from "yaml";

const scheduleRoot = new URL("../src/content/training-schedules/2027/", import.meta.url);
const relativeFiles = globSync("**/*.md", { cwd: scheduleRoot }).sort();
const entries = relativeFiles.map((file) => {
  const raw = readFileSync(new URL(file, scheduleRoot), "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  return { file, raw, data: match ? parseYaml(match[1]) : {} };
});

const trainingSlugs = globSync("*.md", {
  cwd: new URL("../src/content/training/", import.meta.url),
})
  .filter((file) => !file.endsWith("-en.md"))
  .map((file) => {
    const raw = readFileSync(new URL(`../src/content/training/${file}`, import.meta.url), "utf8");
    const data = parseYaml(raw.split("---")[1] ?? "");
    return data.draft !== true && typeof data.slug === "string" ? data.slug : null;
  })
  .filter(Boolean);

const serviceSlugs = globSync("*.md", {
  cwd: new URL("../src/content/services/", import.meta.url),
}).map((file) => {
  const raw = readFileSync(
    new URL(`../src/content/services/${file}`, import.meta.url),
    "utf8",
  );
  return raw.match(/^slug:\s*"([^"]+)"/m)?.[1];
}).filter(Boolean);

test("2027 schedule archive has exactly 48 dated entries", () => {
  assert.equal(entries.length, 48);
});

test("every published Indonesian training has at least one 2027 schedule entry", () => {
  const counts = new Map();
  for (const { data } of entries) {
    counts.set(data.trainingSlug, (counts.get(data.trainingSlug) ?? 0) + 1);
  }
  for (const slug of trainingSlugs) {
    const count = counts.get(slug) ?? 0;
    assert.ok(count >= 1, `${slug}: expected at least 1 schedule entry, found ${count}`);
  }
  assert.equal(counts.size, trainingSlugs.length);
});

test("every schedule uses a valid 2027 four-day range in Asia/Jakarta", () => {
  for (const { file, data } of entries) {
    assert.match(String(data.startDate), /^2027-\d{2}-\d{2}$/, `${file}: unexpected startDate ${data.startDate}`);
    assert.match(String(data.endDate), /^2027-\d{2}-\d{2}$/, `${file}: unexpected endDate ${data.endDate}`);
    const days = Math.round((new Date(`${data.endDate}T00:00:00Z`) - new Date(`${data.startDate}T00:00:00Z`)) / 86400000) + 1;
    assert.equal(days, 4, `${file}: expected 4-day range, got ${days} day(s)`);
    assert.equal(data.timezone, "Asia/Jakarta", `${file}: expected Asia/Jakarta timezone`);
    assert.equal(
      data.slug,
      `jadwal-${data.trainingSlug}-2027-${data.startDate}`,
      `${file}: slug must encode training, year, and start date`,
    );
  }
});

test("schedule slugs are unique", () => {
  const slugs = entries.map((entry) => entry.data.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("every schedule references a published training", () => {
  for (const { file, data } of entries) {
    assert.ok(trainingSlugs.includes(data.trainingSlug), `${file}: unknown trainingSlug ${data.trainingSlug}`);
  }
});

test("every serviceSlug references an existing service", () => {
  for (const { file, data } of entries) {
    if (data.serviceSlug) {
      assert.ok(serviceSlugs.includes(data.serviceSlug), `${file}: unknown serviceSlug ${data.serviceSlug}`);
    }
  }
});

test("no schedule uses consultation wording", () => {
  for (const { file, raw } of entries) {
    assert.doesNotMatch(raw, /konsult|consult/i, `${file}: prohibited terminology`);
  }
});
