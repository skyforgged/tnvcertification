import { buildSitemapIndex, sitemapResponse } from "../lib/frontmatter-sitemap";

export function GET() {
  return sitemapResponse(buildSitemapIndex());
}
