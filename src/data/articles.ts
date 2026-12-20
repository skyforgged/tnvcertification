/**
 * Shared article query logic. Homepage, service index, service detail and the
 * archive all consume this module so sort and filter rules are defined once.
 */
import { globSync } from "tinyglobby";
import { readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { siteSettings } from "../site";
import { categoryTitles } from "./categories";
import type { ArticleLang } from "../lib/article-routing.ts";
import { numericEntryId } from "../lib/numeric-entry-id.ts";
import type { SeoAlternate } from "../lib/seo";

export interface Article {
  id: string;
  slug: string;
  title: string;
  intro: string;
  metaDescription: string;
  pubDate: Date;
  updatedDate?: Date;
  effectiveDate: Date;
  lang: string;
  translationKey: string;
  featuredImage: { src: string; alt: string; caption?: string };
  categoryIds: string[];
  categories: string[];
  serviceId?: number;
  relatedArticleIds?: number[];
  body: string;
}

function readFrontmatter(filePath: string): { data: Record<string, unknown>; body: string } | null {
  const raw = readFileSync(filePath, "utf8");
  const trimmed = raw.trimStart();
  if (!trimmed.startsWith("---")) return null;

  const parts = trimmed.slice(3).split(/\r?\n---/);
  const frontmatterPart = parts[0];
  if (frontmatterPart === undefined) return null;

  let data: unknown;
  try {
    data = parseYaml(frontmatterPart);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;

  const body = parts.length > 1 ? parts.slice(1).join("\n").trimStart() : "";
  return { data: data as Record<string, unknown>, body };
}

function asDate(value: unknown): Date | undefined {
  if (value instanceof Date) return value;
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date;
  }
  return undefined;
}

function toArticle(data: Record<string, unknown>, body: string): Article | null {
  const pubDate = asDate(data.pubDate);
  if (
    data.draft === true ||
    typeof data.id !== "number" ||
    typeof data.title !== "string" ||
    typeof data.slug !== "string" ||
    typeof data.intro !== "string" ||
    typeof data.metaDescription !== "string" ||
    typeof data.lang !== "string" ||
    typeof data.translationKey !== "string" ||
    pubDate === undefined ||
    typeof data.featuredImage !== "object" ||
    data.featuredImage === null
  ) {
    return null;
  }

  const image = data.featuredImage as Record<string, unknown>;
  if (typeof image.src !== "string" || typeof image.alt !== "string") return null;

  const updatedDate = asDate(data.updatedDate);
  const categoryIds = Array.isArray(data.categoryIds)
    ? data.categoryIds.filter((value): value is string => typeof value === "string")
    : [];
  const relatedArticleIds = Array.isArray(data.relatedArticleIds)
    ? data.relatedArticleIds.filter(
        (value): value is number => typeof value === "number" && Number.isInteger(value) && value > 0,
      )
    : [];
  return {
    id: numericEntryId(data),
    slug: data.slug,
    title: data.title,
    intro: data.intro,
    metaDescription: data.metaDescription,
    pubDate,
    updatedDate,
    effectiveDate: updatedDate ?? pubDate,
    lang: data.lang,
    translationKey: data.translationKey,
    featuredImage: {
      src: image.src,
      alt: image.alt,
      ...(typeof image.caption === "string" ? { caption: image.caption } : {}),
    },
    categoryIds,
    categories: categoryTitles(categoryIds, data.lang),
    ...(typeof data.serviceId === "number" ? { serviceId: data.serviceId } : {}),
    ...(relatedArticleIds.length > 0 ? { relatedArticleIds } : {}),
    body,
  };
}

function compareArticles(a: Article, b: Article): number {
  const byEffective = b.effectiveDate.getTime() - a.effectiveDate.getTime();
  if (byEffective !== 0) return byEffective;
  const byPub = b.pubDate.getTime() - a.pubDate.getTime();
  if (byPub !== 0) return byPub;
  const byId = Number(a.id) - Number(b.id);
  return byId !== 0 ? byId : a.slug.localeCompare(b.slug);
}

/** Published articles in canonical order. Invalid entries are skipped. */
export function getPublishedArticles(lang: ArticleLang = "id"): Article[] {
  const files = globSync("src/content/articles/**/*.{md,mdx}", { onlyFiles: true });
  const articles: Article[] = [];
  for (const file of files) {
    const payload = readFrontmatter(file);
    if (payload === null) continue;
    if (payload.data.lang !== lang) continue;
    const article = toArticle(payload.data, payload.body);
    if (article !== null) articles.push(article);
  }
  return articles.sort(compareArticles);
}

/** Global ranks 1–3. */
export function getHomepageArticles(articles: Article[]): Article[] {
  return articles.slice(0, 3);
}

/** Global ranks 4–6, never repeating homepage ranks. */
export function getServiceIndexArticles(articles: Article[]): Article[] {
  return articles.slice(3, 6);
}

/** Contextual section: only an explicit serviceId match counts. */
export function getRelatedArticles(articles: Article[], serviceId: number): Article[] {
  return articles.filter((article) => article.serviceId === serviceId);
}

/** Explicit article-to-article links by canonical numeric article ID, preserving canonical order. */
export function getRelatedArticlesByIds(
  articles: Article[],
  relatedArticleIds?: number[],
  excludeArticleId?: number | string,
): Article[] {
  if (!relatedArticleIds?.length) return [];
  const allowed = new Set(relatedArticleIds.map((id) => String(id)));
  const exclude = excludeArticleId !== undefined ? String(excludeArticleId) : undefined;
  return articles.filter((article) => allowed.has(String(article.id)) && String(article.id) !== exclude);
}

/** Reciprocal alternates derived from an explicit translationKey group. */
export function hreflangAlternates(
  translations: Array<{ lang: string; path: string }>,
): SeoAlternate[] {
  return translations.map(({ lang, path }) => ({
    lang,
    href: new URL(path, siteSettings.url).toString(),
  }));
}
