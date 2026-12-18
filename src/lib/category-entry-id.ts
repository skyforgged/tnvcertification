/** Stable content-collection ID for bilingual category records. */
export interface CategoryEntryIdData {
  slug?: unknown;
  lang?: unknown;
}

export function categoryEntryId(data: CategoryEntryIdData): string {
  const { slug, lang } = data;
  if (typeof slug !== "string" || slug.length === 0 || (lang !== "id" && lang !== "en")) {
    throw new Error("Category entry requires a slug and a supported language.");
  }
  return `${slug}-${lang}`;
}
