/**
 * Category title lookup for article cards. Category identity stays explicit:
 * articles reference stable category slugs, and titles come from the matching
 * language record in the category collection.
 */
import { globSync } from "tinyglobby";
import { readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";

interface CategoryRecord {
  lang: string;
  slug: string;
  title: string;
}

let titleIndex: Map<string, string> | null = null;

function categoryTitleIndex(): Map<string, string> {
  if (titleIndex !== null) return titleIndex;
  const map = new Map<string, string>();
  for (const file of globSync("src/content/categories/*.md", { onlyFiles: true })) {
    const raw = readFileSync(file, "utf8").trimStart();
    if (!raw.startsWith("---")) continue;
    const data = parseYaml(raw.slice(3).split(/\r?\n---/)[0] ?? "") as CategoryRecord | null;
    if (typeof data?.slug !== "string" || typeof data.lang !== "string" || typeof data.title !== "string") continue;
    map.set(`${data.lang}:${data.slug}`, data.title);
  }
  titleIndex = map;
  return map;
}

/** Localized titles for explicit category slug references, in reference order. */
export function categoryTitles(categoryIds: string[], lang: string): string[] {
  const map = categoryTitleIndex();
  const normalizedLang = lang === "en" ? "en" : "id";
  return categoryIds.flatMap((id) => {
    const title = map.get(`${normalizedLang}:${id}`);
    return title ? [title] : [];
  });
}
