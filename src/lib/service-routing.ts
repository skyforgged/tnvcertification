/**
 * Shared routing rules for language-separated service pages.
 * English public content lives under /en/*; Indonesian content stays at the root.
 */
import { siteSettings } from "../site.ts";
import type { SeoAlternate } from "./seo.ts";

export type ServiceLang = "id" | "en";

const INDEX_PATHS: Record<ServiceLang, string> = {
  id: "/services/",
  en: "/en/services/",
};

export function serviceIndexPath(lang: ServiceLang): string {
  return INDEX_PATHS[lang];
}

export function servicePath(service: { lang: string; slug: string }): string {
  const lang: ServiceLang = service.lang === "en" ? "en" : "id";
  return `${serviceIndexPath(lang)}${service.slug}/`;
}

export function isPublishedServiceForLang(
  data: { draft?: boolean; lang?: string },
  lang: ServiceLang,
): boolean {
  return data.draft !== true && data.lang === lang;
}

type ServiceIdentity = { lang: string; slug: string; translationKey: string };

/** Reciprocal alternates resolved through the stable translationKey, not the slug. */
export function serviceAlternates(
  current: ServiceIdentity,
  services: readonly ServiceIdentity[],
): SeoAlternate[] {
  const currentLang: ServiceLang = current.lang === "en" ? "en" : "id";
  return (["id", "en"] as const).flatMap((lang) => {
    const target = lang === currentLang
      ? current
      : services.find((service) =>
        (service.lang === "en" ? "en" : "id") === lang
        && service.translationKey === current.translationKey,
      );
    if (!target) return [];
    return [{
      lang,
      href: new URL(servicePath({ lang: target.lang, slug: target.slug }), siteSettings.url).toString(),
    }];
  });
}
