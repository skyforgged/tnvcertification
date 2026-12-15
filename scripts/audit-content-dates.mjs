import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

const root = process.cwd();
const contentRoots = ["src/content", "docs/drafts"];
const fields = ["pubDate", "updatedDate"];
const datePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const defaultDate = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
const fixMode = process.argv.includes("--fix");

function filesIn(directory) {
  const absolute = path.join(root, directory);
  const entries = readdirSync(absolute, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const relative = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesIn(relative);
    if (/\.md$/.test(entry.name) && entry.name.endsWith("-research.md")) return [];
    return /\.(md|yaml)$/.test(entry.name) ? [relative] : [];
  });
}

function sourceBody(file) {
  const source = readFileSync(path.join(root, file), "utf8");
  if (file.endsWith(".md")) {
    const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!match) throw new Error(`${file}: missing YAML frontmatter`);
    return { source, body: match[1], start: match.index + match[0].length - match[1].length - 4 - (match[0].endsWith("\r\n") ? 2 : 1) };
  }
  return { source, body: source, start: 0 };
}

function fieldMatches(body, field) {
  const pattern = new RegExp(`^\\s*(?:"${field}"|${field})\\s*:\\s*(?:"([^"]+)"|'([^']+)'|([^,\\s]+))\\s*,?\\s*$`, "gm");
  return [...body.matchAll(pattern)].map((match) => match[1] ?? match[2] ?? match[3]);
}

function validateDate(file, field, value) {
  if (typeof value !== "string" || !datePattern.test(value)) {
    return `${file}: ${field} must be UTC ISO-8601 with second precision (YYYY-MM-DDTHH:mm:ssZ)`;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().replace(/\.\d{3}Z$/, "Z") !== value) {
    return `${file}: ${field} is not a valid UTC timestamp: ${value}`;
  }
  return undefined;
}

function timestamp(value) {
  return new Date(value).getTime();
}

function uniqueTimestamp(value, used) {
  let candidate = timestamp(value);
  while (used.has(candidate)) candidate += 1000;
  used.add(candidate);
  return new Date(candidate).toISOString().replace(/\.\d{3}Z$/, "Z");
}

function replaceOrInsert(source, file, values) {
  const jsonStyle = file.endsWith(".yaml") && /^\s*\{\s*$/m.test(source);
  let output = source;
  const missing = fields.filter((field) => !new RegExp(`^(\\s*)(?:"${field}"|${field})\\s*:` , "m").test(output));
  if (missing.length) {
    const lines = missing.map((field) => `${jsonStyle ? "  " : ""}${jsonStyle ? `"${field}"` : field}: "${values[field]}"${jsonStyle ? "," : ""}`);
    if (jsonStyle) output = output.replace(/^\{\s*$/m, `{\n${lines.join("\n")}`);
    else if (file.endsWith(".md")) output = output.replace(/^---\r?\n/, `---\n${lines.join("\n")}\n`);
    else output = `${lines.join("\n")}\n${output}`;
  }
  for (const field of fields) {
    const line = new RegExp(`^(\\s*)(?:"${field}"|${field})\\s*:\\s*[^\\n]*$`, "m");
    const replacement = `${jsonStyle ? "  " : ""}${jsonStyle ? `"${field}"` : field}: "${values[field]}"${jsonStyle ? "," : ""}`;
    if (line.test(output)) {
      output = output.replace(line, replacement);
      continue;
    }
  }
  return output;
}

function run() {
  const files = contentRoots.flatMap(filesIn).sort();
  const entries = files.map((file) => {
    const { source, body } = sourceBody(file);
    let parsed;
    try {
      parsed = parse(body);
    } catch (error) {
      throw new Error(`${file}: invalid YAML (${error.message})`, { cause: error });
    }
    const values = Object.fromEntries(fields.map((field) => [field, fieldMatches(body, field)[0]]));
    return { file, source, body, parsed, values };
  });

  if (fixMode) {
    const used = Object.fromEntries(fields.map((field) => [field, new Set()]));
    for (const entry of entries) {
      const pubDate = entry.values.pubDate ?? defaultDate;
      entry.values.pubDate = uniqueTimestamp(pubDate, used.pubDate);
      const existingUpdated = entry.values.updatedDate ? timestamp(entry.values.updatedDate) : 0;
      const minimumUpdated = timestamp(entry.values.pubDate) + 1000;
      entry.values.updatedDate = uniqueTimestamp(
        new Date(Math.max(existingUpdated, minimumUpdated)).toISOString().replace(/\.\d{3}Z$/, "Z"),
        used.updatedDate,
      );
      writeFileSync(path.join(root, entry.file), replaceOrInsert(entry.source, entry.file, entry.values));
    }
  }

  const errors = [];
  const seen = Object.fromEntries(fields.map((field) => [field, new Map()]));
  for (const entry of entries) {
    const { body } = sourceBody(entry.file);
    for (const field of fields) {
      const matches = fieldMatches(body, field);
      if (matches.length !== 1) {
        errors.push(`${entry.file}: expected exactly one ${field}, found ${matches.length}`);
        continue;
      }
      const error = validateDate(entry.file, field, matches[0]);
      if (error) errors.push(error);
      if (field === "updatedDate" && entry.values.pubDate && timestamp(matches[0]) <= timestamp(entry.values.pubDate)) {
        errors.push(`${entry.file}: updatedDate must be later than pubDate`);
      }
      if (field === "updatedDate" && entry.values.pubDate === matches[0]) {
        errors.push(`${entry.file}: updatedDate must not equal pubDate`);
      }
      const duplicate = seen[field].get(matches[0]);
      if (duplicate) errors.push(`${entry.file}: duplicate ${field} ${matches[0]} (already used by ${duplicate})`);
      else seen[field].set(matches[0], entry.file);
    }
  }
  if (errors.length) {
    console.error(`Content date audit failed with ${errors.length} issue(s):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Content date audit passed: ${entries.length} file(s); unique UTC-second pubDate and updatedDate values.`);
}

run();
