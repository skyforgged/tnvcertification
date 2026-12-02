import { buildLanguageSitemap, sitemapResponse } from "../lib/frontmatter-sitemap";

export async function GET() {
  return sitemapResponse(await buildLanguageSitemap("en"));
}
