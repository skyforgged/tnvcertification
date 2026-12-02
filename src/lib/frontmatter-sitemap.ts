import { getCollection } from "astro:content";
import { siteSettings } from "../site";

export type SitemapLanguage = "id" | "en";

const STATIC_PAGE_SLUGS = new Set([
  "home",
  "services",
  "csms",
  "trainings",
  "schedules",
  "articles",
]);

function xmlEscape(value: string): string {
  return value.replace(/[<>&'"]/g, (character) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    '"': "&quot;",
  })[character] ?? character);
}

function isoDate(value: Date | undefined): string | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

interface SitemapUrl {
  loc: string;
  lastmod?: string;
}

function absoluteUrl(path: string): string {
  return new URL(path, siteSettings.url).toString();
}

function pagePath(slug: string, lang: SitemapLanguage): string {
  if (slug === "home") return lang === "en" ? "/en/" : "/";
  if (slug.startsWith("csms/")) {
    const topic = slug.slice("csms/".length);
    return lang === "en" ? `/en/csms/${topic}/` : `/csms/${topic}/`;
  }
  if (STATIC_PAGE_SLUGS.has(slug)) {
    return lang === "en" ? `/en/${slug}/` : `/${slug}/`;
  }
  return lang === "en" ? `/en/${slug}/` : `/${slug}/`;
}

function urlEntry(path: string, updatedDate?: Date, pubDate?: Date): SitemapUrl {
  const lastmod = isoDate(updatedDate ?? pubDate);
  return { loc: absoluteUrl(path), ...(lastmod ? { lastmod } : {}) };
}

export async function buildLanguageSitemap(lang: SitemapLanguage): Promise<string> {
  const [pages, services, articles, trainings] = await Promise.all([
    getCollection("pages", ({ data }) => data.draft !== true && data.lang === lang),
    getCollection("services", ({ data }) => data.draft !== true && data.lang === lang),
    getCollection("articles", ({ data }) => data.draft !== true && data.lang === lang),
    getCollection("training", ({ data }) => data.draft !== true && data.lang === lang),
  ]);

  const urls: SitemapUrl[] = [];

  for (const entry of pages) {
    urls.push(urlEntry(
      pagePath(entry.data.slug, lang),
      entry.data.updatedDate,
      entry.data.pubDate,
    ));
  }

  for (const entry of services) {
    urls.push(urlEntry(
      lang === "en" ? `/en/services/${entry.data.slug}/` : `/services/${entry.data.slug}/`,
      entry.data.updatedDate,
      entry.data.pubDate,
    ));
  }

  for (const entry of articles) {
    urls.push(urlEntry(
      lang === "en" ? `/en/articles/${entry.data.slug}/` : `/articles/${entry.data.slug}/`,
      entry.data.updatedDate,
      entry.data.pubDate,
    ));
  }

  for (const entry of trainings) {
    urls.push(urlEntry(
      lang === "en" ? `/en/trainings/${entry.data.slug}/` : `/trainings/${entry.data.slug}/`,
      entry.data.updatedDate,
      entry.data.pubDate,
    ));
  }

  const unique = new Map<string, SitemapUrl>();
  for (const entry of urls) unique.set(entry.loc, entry);

  const body = [...unique.values()]
    .sort((a, b) => a.loc.localeCompare(b.loc))
    .map((entry) => [
      "  <url>",
      `    <loc>${xmlEscape(entry.loc)}</loc>`,
      ...(entry.lastmod ? [`    <lastmod>${entry.lastmod}</lastmod>`] : []),
      "  </url>",
    ].join("\n"))
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    body,
    "</urlset>",
    "",
  ].join("\n");
}

export function sitemapResponse(xml: string): Response {
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}

export function buildSitemapIndex(): string {
  const sitemapUrls = ["sitemap-id.xml", "sitemap-en.xml"]
    .map((file) => absoluteUrl(`/${file}`));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapUrls.map((loc) => [
      "  <sitemap>",
      `    <loc>${xmlEscape(loc)}</loc>`,
      "  </sitemap>",
    ].join("\n")),
    "</sitemapindex>",
    "",
  ].join("\n");
}
