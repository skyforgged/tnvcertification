/**
 * Shared schedule archive query. The Indonesian and English index routes and
 * their paginated counterparts consume this module so publication filtering,
 * ordering, and slicing are defined once.
 */
import { getCollection, type CollectionEntry } from "astro:content";
import { sortSchedulesByStartDate } from "../lib/schedule-display";

export const SCHEDULE_PAGE_SIZE = 24;

export type ScheduleArchiveLang = "id" | "en";

export interface ScheduleArchiveItem {
  schedule: CollectionEntry<"trainingSchedules">;
  training: CollectionEntry<"training">;
}

export interface ScheduleArchivePage {
  items: ScheduleArchiveItem[];
  page: number;
  pageCount: number;
}

export async function getScheduleArchivePage(
  lang: ScheduleArchiveLang,
  page: number,
): Promise<ScheduleArchivePage> {
  const [schedules, trainings] = await Promise.all([
    getCollection("trainingSchedules"),
    getCollection(
      "training",
      ({ data }) => data.draft !== true && data.lang === lang,
    ),
  ]);

  const trainingBySlug = new Map(
    trainings.map((training) => [training.data.slug, training]),
  );

  const published = schedules.filter(
    (schedule) =>
      schedule.data.registrationStatus !== "cancelled" &&
      trainingBySlug.has(schedule.data.trainingSlug),
  );
  const ordered = sortSchedulesByStartDate(published);
  const pageCount = Math.max(1, Math.ceil(ordered.length / SCHEDULE_PAGE_SIZE));
  const currentPage =
    Number.isInteger(page) && page >= 1 ? Math.min(page, pageCount) : 1;
  const items = ordered
    .slice(
      (currentPage - 1) * SCHEDULE_PAGE_SIZE,
      currentPage * SCHEDULE_PAGE_SIZE,
    )
    .map((schedule) => ({
      schedule,
      training: trainingBySlug.get(schedule.data.trainingSlug)!,
    }));

  return { items, page: currentPage, pageCount };
}
