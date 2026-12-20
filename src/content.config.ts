import { defineCollection } from "astro/content/config";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { collectionRegistry } from "./data/collections.ts";
import { isSupportedLinkUrl } from "./lib/link-url.ts";
import { numericEntryId } from "./lib/numeric-entry-id.ts";
import { pageEntryId } from "./lib/page-entry-id.ts";
import { categoryEntryId } from "./lib/category-entry-id.ts";
import { trainingVenueIds } from "./site.ts";

/**
 * Shared image-object schema (single primary / optional gallery).
 * `src`: relative path / asset URL.
 * `alt`: alternative text; must explain the title with "adalah".
 * `caption`: optional caption.
 */
const imageObjectSchema = z.object({
  src: z.string().min(1, "image src is required"),
  alt: z.string().min(1, "image alt is required"),
  caption: z.string().optional(),
});

// --- Shared blocks (discriminated union) ---
// Explicit surface overrides the renderer's accessible alternating section palette.
const sectionSurfaceSchema = z.enum(["white", "blue", "navy", "mint", "coral", "cream"]);
const blockIdSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "block id must be lowercase kebab-case");
const faqBlock = z.object({
  type: z.literal("faq"),
  id: blockIdSchema,
  surface: sectionSurfaceSchema.optional(),
  items: z
    .array(
      z.object({
        question: z.string().min(1),
        answer: z.string().min(1),
      }),
    )
    .min(1),
});

const paragraphBlock = z.object({
  type: z.literal("paragraph"),
  text: z.string().min(1),
});

const headingBlock = z.object({
  type: z.literal("heading"),
  level: z.number().int().min(3).max(4),
  text: z.string().min(1),
  id: blockIdSchema.optional(),
});

const listBlock = z.object({
  type: z.literal("list"),
  style: z.enum(["ordered", "unordered"]),
  items: z.array(z.string().min(1)).min(1),
});

const tableBlock = z.object({
  type: z.literal("table"),
  caption: z.string().min(1),
  columns: z.array(z.object({ key: z.string().min(1), label: z.string().min(1) })).min(1),
  rows: z.array(z.record(z.string(), z.string())).min(1),
});

const calloutBlock = z.object({
  type: z.literal("callout"),
  tone: z.enum(["info", "notice", "warning"]),
  title: z.string().min(1),
  text: z.string().min(1),
});

const definedTermBlock = z.object({
  type: z.literal("definedTerm"),
  term: z.string().min(1),
  definition: z.string().min(1),
});

const nestedHowToBlock = z.object({
  type: z.literal("howto"),
  name: z.string().min(1),
  description: z.string().optional(),
  steps: z.array(z.object({
    title: z.string().min(1),
    description: z.string().min(1),
  })).min(1),
});

const editorialContentBlock = z.discriminatedUnion("type", [
  paragraphBlock,
  headingBlock,
  listBlock,
  tableBlock,
  calloutBlock,
  definedTermBlock,
  nestedHowToBlock,
]);

const contentSectionBlock = z.object({
  type: z.literal("content-section"),
  id: blockIdSchema.optional(),
  surface: sectionSurfaceSchema.optional(),
  layout: z.enum(["numbered-grid", "editorial", "bento", "highlight", "feature-list", "comparison"]).optional(),
  schema: z.enum(["WebPageElement", "ItemList"]).optional(),
  eyebrow: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  fullWidth: z.object({
    eyebrow: z.string().optional(),
    title: z.string().min(1),
    description: z.string().optional(),
  }).optional(),
  image: imageObjectSchema.optional(),
  content: z.array(editorialContentBlock).optional(),
  items: z.array(z.object({
    title: z.string().min(1),
    description: z.string().min(1),
  })).optional(),
});

const howToBlock = z.object({
  type: z.literal("howto"),
  id: blockIdSchema.optional(),
  surface: sectionSurfaceSchema.optional(),
  layout: z.enum(["steps", "timeline", "compact"]).optional(),
  title: z.string().optional(),
  steps: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      image: imageObjectSchema.optional(),
    }),
  ).min(1, "howto requires at least one step"),
});

const ctaBlock = z.object({
  type: z.literal("cta"),
  id: blockIdSchema.optional(),
  surface: sectionSurfaceSchema.optional(),
  variant: z.enum(["primary", "secondary", "ghost"]).optional().default("primary"),
  title: z.string().optional(),
  description: z.string().optional(),
  link: z
    .object({
      label: z.string().min(1),
      url: z.string().refine(isSupportedLinkUrl, "link URL must be an absolute http(s) URL or a root-relative path").optional(),
    })
    .optional(),
});

// --- Page structure blocks (development-mode combined page pattern) ---
const heroSlideSchema = z.object({
  eyebrow: z.string().optional(),
  title: z.string().min(1),
  description: z.string().min(1),
});

const heroBlock = z.object({
  type: z.literal("hero"),
  id: blockIdSchema.optional(),
  surface: sectionSurfaceSchema.optional(),
  eyebrow: z.string().optional(),
  title: z.string().min(1),
  description: z.string().min(1, "hero description is required"),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  slides: z.array(heroSlideSchema).min(1).optional(),
});

const linkGridBlock = z.object({
  type: z.literal("link-grid"),
  id: blockIdSchema.optional(),
  surface: sectionSurfaceSchema.optional(),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  items: z.array(z.object({
    eyebrow: z.string().optional(),
    title: z.string().min(1),
    description: z.string().optional(),
    href: z.string().refine(isSupportedLinkUrl, "link href must be an absolute http(s) URL or a root-relative path"),
    actionLabel: z.string().optional(),
  })).min(1),
});

const listingBlock = z.object({
  type: z.literal("listing"),
  id: blockIdSchema.optional(),
  surface: sectionSurfaceSchema.optional(),
  source: z.enum(["services", "trainings", "schedules", "articles"]),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  emptyTitle: z.string().optional(),
  emptyDescription: z.string().optional(),
  emptyActionLabel: z.string().optional(),
  emptyActionHref: z.string().optional(),
  actionLabel: z.string().optional(),
  actionHref: z.string().optional(),
});

const upcomingSchedulesBlock = z.object({
  type: z.literal("upcoming-schedules"),
  id: blockIdSchema.optional(),
  surface: sectionSurfaceSchema.optional(),
  eyebrow: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  emptyTitle: z.string().optional(),
  emptyDescription: z.string().optional(),
});

const contactBlock = z.object({
  type: z.literal("contact"),
  id: blockIdSchema.optional(),
  surface: sectionSurfaceSchema.optional(),
  eyebrow: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  labels: z.object({
    email: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
  }).optional(),
  showTrainingVenues: z.boolean().optional(),
  trainingVenuesTitle: z.string().min(1).optional(),
});

const pageBlockSchema = z.discriminatedUnion("type", [
  heroBlock,
  linkGridBlock,
  listingBlock,
  upcomingSchedulesBlock,
  contactBlock,
  contentSectionBlock,
  faqBlock,
  howToBlock,
  ctaBlock,
]);

/**
 * Fields shared by every publishable page-like entry. Schedule and category
 * records keep their own schemas because they are not editorial pages.
 */
const baseEntrySchema = z.object({
  title: z.string().min(1, "title is required"),
  intro: z.string().min(1, "intro is required"),
  slug: z.string().min(1),
  metaDescription: z.string().min(1, "meta description is required"),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
  featuredImage: imageObjectSchema,
  images: z.array(imageObjectSchema).optional(),
  lang: z.enum(["id", "en"]),
  translationKey: z.string().min(1, "translationKey is required"),
});

// --- Articles ---
const articleSchema = baseEntrySchema.extend({
  id: z.number().int().positive(),
  featuredImage: imageObjectSchema.optional(),
  draft: z.boolean().optional(),
  categoryIds: z.array(z.string()).optional(),
  // Explicit optional association; never inferred from labels, categories or slugs.
  serviceId: z.number().int().positive().optional(),
  // Explicit article-to-article links by canonical numeric article ID.
  relatedArticleIds: z.array(z.number().int().positive()).optional(),
  // Explicit course relationships for article topic graphs.
  relatedTrainingSlugs: z.array(z.string().min(1)).optional(),
  // Frontmatter-only article pages: hero + content blocks replace the Markdown body.
  blocks: z.array(pageBlockSchema).optional(),
});

// --- Services ---
const serviceSchema = baseEntrySchema.extend({
  id: z.number().int().positive(),
  draft: z.boolean().optional(),
  categoryIds: z.array(z.string()).optional(),
  serviceType: z.string().optional(),
  category: z.string().optional(),
  // Frontmatter-only service pages: hero + content blocks replace the Markdown body.
  blocks: z.array(pageBlockSchema).optional(),
  relatedArticles: z.object({
    title: z.string().min(1),
    emptyTitle: z.string().optional(),
  }).optional(),
});

// --- Training (program/course page) ---
const trainingHeroSchema = z.object({
  headline: z.string().min(1, "hero headline is required"),
  eyebrow: z.string().optional(),
  description: z.string().optional(),
  alt: z.string().min(1, "hero image alt is required"),
  cta: z
    .object({
      label: z.string().min(1),
      url: z.string().url(),
    })
    .optional(),
});

const trainingSchema = baseEntrySchema.extend({
  id: z.number().int().positive(),
  programType: z.enum(["internal-auditor", "lead-auditor"]).optional().default("internal-auditor"),
  draft: z.boolean().optional(),
  categoryIds: z.array(z.string()).optional(),
  // Explicit links to published service entries; never infer from course title.
  relatedServiceSlugs: z.array(z.string().min(1)).optional(),
  hero: trainingHeroSchema.optional(),
  blocks: z.array(pageBlockSchema).optional(),
});

// --- Categories (taxonomy records, not editorial pages) ---
const categorySchema = z.object({
  title: z.string().min(1, "title is required"),
  slug: z.string().min(1),
  description: z.string().optional(),
  lang: z.enum(["id", "en"]),
  translationKey: z.string().min(1, "translationKey is required"),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
  // Candidate categories remain non-public until their scope is approved.
  status: z.enum(["planned", "active"]).default("planned"),
});

// --- Training schedules (event records; training link is required) ---
// Shape alone admits impossible dates such as 2027-13-45, which would render as
// "Invalid Date". A round-trip through UTC keeps only real calendar dates.
const calendarDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "date must be a valid calendar date");

const trainingScheduleSchema = z.object({
  id: z.number().int().positive().optional(),
  ulid: z.string().min(1).optional(),
  trainingId: z.number().int().positive().optional(),
  year: z.number().int().positive().optional(),
  trainingSlug: z.string().min(1, "trainingSlug is required"),
  serviceSlug: z.string().optional(),
  startDate: calendarDateSchema.optional(),
  endDate: calendarDateSchema.optional(),
  timezone: z.string().optional(),
  locationType: z.enum(["offline", "online", "hybrid"]).optional(),
  venueId: z.enum(trainingVenueIds).optional(),
  venue: z.never().optional(),
  city: z.never().optional(),
  province: z.never().optional(),
  registrationStatus: z
    .enum(["open", "closed", "full", "cancelled"])
    .optional(),
  price: z.number().int().min(0).optional(),
  currency: z.string().length(3).optional(),
  quota: z.number().int().positive().optional(),
  registrationUrl: z.string().url().optional(),
  schedulePagePath: z.string().startsWith("/").optional(),
  notes: z.string().optional(),
  slug: z.string().min(1),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
}).superRefine((data, ctx) => {
  if (Boolean(data.startDate) !== Boolean(data.endDate)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "startDate and endDate must be provided together",
      path: [data.startDate ? "endDate" : "startDate"],
    });
  }
  if (data.startDate && data.endDate && data.endDate < data.startDate) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "endDate must not be before startDate",
      path: ["endDate"],
    });
  }
});

// --- General pages ---
const pageSchema = baseEntrySchema.extend({
  id: z.number().int().positive(),
  draft: z.boolean().optional(),
  blocks: z.array(pageBlockSchema).optional(),
});

type LoaderOptions = Pick<Parameters<typeof glob>[0], "generateId">;

function collection<T extends z.ZodTypeAny>(
  name: keyof typeof collectionRegistry,
  schema: T,
  options: LoaderOptions = {},
) {
  return defineCollection({
    loader: glob({
      base: `./${collectionRegistry[name].dir}`,
      pattern: "**/*.{md,mdx}",
      ...options,
    }),
    schema,
  });
}


/**
 * YAML editorial pilot drafts are loaded separately from publishable articles.
 * This keeps unfinished content out of article routes, archives, and sitemaps.
 */
const draftInlineBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("heading"), level: z.literal(3), text: z.string().min(1) }).strict(),
  z.object({ type: z.literal("paragraph"), text: z.string().min(1) }).strict(),
  z.object({ type: z.literal("definedTerm"), term: z.string().min(1), definition: z.string().min(1) }).strict(),
  z.object({
    type: z.literal("callout"),
    tone: z.enum(["info", "warning", "success", "note"]),
    title: z.string().min(1),
    text: z.string().min(1),
  }).strict(),
  z.object({
    type: z.literal("table"),
    caption: z.string().min(1),
    columns: z.array(z.object({ key: z.string().min(1), label: z.string().min(1) }).strict()).min(1),
    rows: z.array(z.record(z.string(), z.string())).min(1),
  }).strict().superRefine((table, ctx) => {
    const keys = table.columns.map((column) => column.key);
    if (new Set(keys).size !== keys.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "table column keys must be unique" });
    }
    table.rows.forEach((row, index) => {
      const actual = Object.keys(row).sort();
      const expected = [...keys].sort();
      if (actual.length !== expected.length || actual.some((key, keyIndex) => key !== expected[keyIndex])) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "table row keys must match the declared columns",
          path: ["rows", index],
        });
      }
    });
  }),
  z.object({
    type: z.literal("howto"),
    name: z.string().min(1),
    description: z.string().min(1),
    steps: z.array(z.object({ title: z.string().min(1), description: z.string().min(1) }).strict()).min(1),
  }).strict(),
  z.object({
    type: z.literal("list"),
    style: z.enum(["ordered", "unordered"]),
    items: z.array(z.string().min(1)).min(1),
  }).strict(),
]);

const articleDraftSectionSchema = z.object({
  type: z.literal("content-section"),
  id: blockIdSchema,
  title: z.string().min(1),
  content: z.array(draftInlineBlockSchema).min(1),
}).strict().superRefine((section, ctx) => {
  const h3Count = section.content.filter((block) => block.type === "heading").length;
  if (h3Count < 3) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "each content section must contain at least three H3 headings",
      path: ["content"],
    });
  }
});

const articleDraftSchema = z.object({
  schemaVersion: z.literal(1),
  contentType: z.literal("article"),
  draftId: z.string().min(1),
  status: z.literal("draft"),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  lang: z.enum(["id", "en"]),
  translationKey: z.string().min(1),
  title: z.string().min(1),
  metaDescription: z.string().min(1).max(180),
  intro: z.string().min(1),
  featuredImage: imageObjectSchema,
  blocks: z.array(articleDraftSectionSchema).min(10),
}).strict().superRefine((article, ctx) => {
  const ids = article.blocks.map((block) => block.id);
  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "content-section IDs must be unique within an article",
      path: ["blocks"],
    });
  }
});

// Keep the P16 pilot outside the canonical collection registry until the YAML renderer is approved.
const articleDrafts = defineCollection({
  loader: glob({
    base: "./docs/drafts",
    pattern: "p16-document-control-iso9001-*.yaml",
  }),
  schema: articleDraftSchema,
});

export const collections = {
  articles: collection("articles", articleSchema, {
    generateId: ({ data }) => numericEntryId(data),
  }),
  services: collection("services", serviceSchema),
  categories: collection("categories", categorySchema, {
    generateId: ({ data }) => categoryEntryId(data),
  }),
  training: collection("training", trainingSchema, {
    generateId: ({ data }) => numericEntryId(data),
  }),
  trainingSchedules: collection("trainingSchedules", trainingScheduleSchema),
  pages: collection("pages", pageSchema, {
    generateId: ({ data }) => pageEntryId(data),
  }),
  articleDrafts,
};
