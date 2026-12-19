/** Shared path rules for training-schedule detail routes. */
import { siteSettings } from "../site.ts";
import type { SeoAlternate } from "./seo.ts";

export type ScheduleLang = "id" | "en";

export function scheduleIndexPath(lang: ScheduleLang): string {
  return lang === "en" ? "/en/schedules/" : "/schedules/";
}

export function schedulePath(schedule: { slug: string }, lang: ScheduleLang = "id"): string {
  return `${scheduleIndexPath(lang)}${schedule.slug}/`;
}

export function scheduleAlternates(slug: string): SeoAlternate[] {
  return (["id", "en"] as const).map((lang) => ({
    lang,
    href: new URL(schedulePath({ slug }, lang), siteSettings.url).toString(),
  }));
}
