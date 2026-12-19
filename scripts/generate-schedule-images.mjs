#!/usr/bin/env node
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const schedulesDir = path.join(root, "src/content/training-schedules");
const trainingsDir = path.join(root, "src/content/training");
const outDir = path.join(root, "public/images/schedules");

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(full)));
    else if (e.isFile() && e.name.endsWith(".md")) files.push(full);
  }
  return files;
}

function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split("\n")) {
    const mm = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!mm) continue;
    let v = mm[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[mm[1]] = v;
  }
  return out;
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function monthNameId(month) {
  return ["JANUARI","FEBRUARI","MARET","APRIL","MEI","JUNI","JULI","AGUSTUS","SEPTEMBER","OKTOBER","NOVEMBER","DESEMBER"][month - 1] || "";
}

function formatDateId(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return `${d.getUTCDate()} ${monthNameId(d.getUTCMonth() + 1)} ${d.getUTCFullYear()}`;
}

function formatRangeId(start, end) {
  if (!start) return "";
  if (!end || end === start) return formatDateId(start);
  const s = new Date(`${start}T00:00:00Z`);
  const e = new Date(`${end}T00:00:00Z`);
  if (s.getUTCMonth() === e.getUTCMonth() && s.getUTCFullYear() === e.getUTCFullYear()) {
    return `${s.getUTCDate()}–${e.getUTCDate()} ${monthNameId(s.getUTCMonth() + 1)} ${s.getUTCFullYear()}`;
  }
  return `${formatDateId(start)} – ${formatDateId(end)}`;
}

function wrapText(text, maxChars) {
  const words = String(text).trim().split(/\s+/);
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (test.length > maxChars && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

function makeSvg({ title, startDate, endDate }) {
  const start = new Date(`${startDate}T00:00:00Z`);
  const day = String(start.getUTCDate());
  const month = monthNameId(start.getUTCMonth() + 1);
  const year = String(start.getUTCFullYear());
  const range = formatRangeId(startDate, endDate);
  const titleLines = wrapText(title, 34);
  const titleY = 320;
  const titleTspans = titleLines
    .map((line, i) => `<tspan x="600" dy="${i === 0 ? 0 : 54}">${escapeXml(line)}</tspan>`)
    .join("");
  const rangeY = titleY + (titleLines.length - 1) * 54 + 70;
  const aria = `${title} - ${range}`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" role="img" aria-label="${escapeXml(aria)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0F2A4A"/>
      <stop offset="100%" stop-color="#1E5FA8"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E04B4B"/>
      <stop offset="100%" stop-color="#B83A3A"/>
    </linearGradient>
    <filter id="shadow" x="-5%" y="-5%" width="115%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000000" flood-opacity="0.22"/>
    </filter>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <circle cx="1030" cy="110" r="220" fill="#FFFFFF" fill-opacity="0.04"/>
  <circle cx="1120" cy="560" r="260" fill="#7BC8A0" fill-opacity="0.08"/>

  <g transform="translate(120 118)" filter="url(#shadow)">
    <rect x="0" y="0" width="300" height="320" rx="28" fill="#FFFFFF"/>
    <rect x="0" y="0" width="300" height="96" rx="28" fill="url(#accent)"/>
    <rect x="0" y="68" width="300" height="28" fill="url(#accent)"/>
    <circle cx="72" cy="34" r="8" fill="#F7D6D6"/>
    <circle cx="228" cy="34" r="8" fill="#F7D6D6"/>
    <rect x="64" y="14" width="16" height="34" rx="8" fill="#FCECEC"/>
    <rect x="220" y="14" width="16" height="34" rx="8" fill="#FCECEC"/>
    <text x="150" y="62" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF" letter-spacing="3">${escapeXml(month.slice(0,3))}</text>
    <text x="150" y="190" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="118" font-weight="800" fill="#0F2A4A">${escapeXml(day)}</text>
    <text x="150" y="255" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#1E5FA8" letter-spacing="4">${escapeXml(year)}</text>
    <line x1="48" y1="282" x2="252" y2="282" stroke="#D7E3F2" stroke-width="2"/>
    <text x="150" y="305" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#6B7C93" letter-spacing="2">JADWAL PELATIHAN</text>
  </g>

  <text x="500" y="170" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#B7D6F5" letter-spacing="4">TNVCERTIFICATION</text>
  <text x="500" y="${titleY}" font-family="Arial, Helvetica, sans-serif" font-size="46" font-weight="800" fill="#FFFFFF">${titleTspans.replaceAll('x="600"', 'x="500"')}</text>
  <text x="500" y="${rangeY}" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="600" fill="#DCECFB">${escapeXml(range)}</text>

  <rect x="500" y="${rangeY + 34}" width="430" height="56" rx="14" fill="#FFFFFF" fill-opacity="0.12" stroke="#FFFFFF" stroke-opacity="0.2"/>
  <text x="528" y="${rangeY + 71}" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF">PT. Inti Prima Sertifikasi</text>
</svg>
`;
}

async function main() {
  const scheduleFiles = (await walk(schedulesDir)).sort();
  const trainingFiles = (await walk(trainingsDir)).sort();
  const trainingTitle = new Map();
  for (const file of trainingFiles) {
    const fm = parseFrontmatter(await readFile(file, "utf8"));
    if (fm.slug && fm.title && (fm.lang === "id" || !trainingTitle.has(fm.slug))) {
      trainingTitle.set(fm.slug, fm.title);
    }
  }

  await mkdir(outDir, { recursive: true });
  let count = 0;
  for (const file of scheduleFiles) {
    const fm = parseFrontmatter(await readFile(file, "utf8"));
    if (!fm.slug || !fm.startDate || !fm.trainingSlug) continue;
    const title = trainingTitle.get(fm.trainingSlug) || fm.trainingSlug;
    const svg = makeSvg({ title, startDate: fm.startDate, endDate: fm.endDate || fm.startDate, slug: fm.slug });
    await writeFile(path.join(outDir, `${fm.slug}.svg`), svg, "utf8");
    count++;
  }
  console.log(`Generated ${count} schedule SVG source(s); converting to WebP...`);
  const { spawnSync } = await import("node:child_process");
  const result = spawnSync("pnpm", ["dlx", "sharp-cli@6.1.0", "-i", path.join(outDir, "*.svg"), "-o", outDir + "/", "-f", "webp", "-q", "82", "--effort", "6", "--density", "144", "resize", "1200"], { cwd: root, stdio: "inherit" });
  if (result.status !== 0) throw new Error(`sharp-cli failed (${result.status})`);
  // remove svg sources from public output
  const { unlink } = await import("node:fs/promises");
  for (const file of scheduleFiles) {
    const fm = parseFrontmatter(await readFile(file, "utf8"));
    if (!fm.slug) continue;
    try { await unlink(path.join(outDir, `${fm.slug}.svg`)); } catch {
      // Ignore missing temporary SVG source.
    }
  }
  console.log(`Converted ${count} schedule image(s) to WebP in ${path.relative(root, outDir)}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
