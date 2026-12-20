/**
 * Canonical JSON-LD entities. Organization is defined once from site.ts and
 * referenced by @id from other entity graphs (for example service pages).
 */
import { organization, siteSettings, trainingVenueIds, trainingVenues } from "../site.ts";
import { siteCrumb } from "../data/breadcrumbs.ts";
import { resolveTrainingVenue } from "../data/training-venues.ts";
import type { PageBlock } from "../data/pages";
import { blockAnchorId } from "../lib/block-ids.ts";

export const ORGANIZATION_ID = `${siteSettings.url}/#organization`;

export function definedTermSetNodes(
  id: string,
  name: string,
  termIdPrefix: string,
  entries: ReadonlyArray<{ title: string; description?: string; url?: string }>,
) {
  if (!entries.length) return [];
  const pageUrl = id.split("#")[0];
  const terms = entries.map(({ title, description, url }, index) => ({
    "@type": "DefinedTerm",
    "@id": index === 0 ? termIdPrefix : `${termIdPrefix}-${index + 1}`,
    name: title,
    ...(description ? { description } : {}),
    url: url ?? pageUrl,
    inDefinedTermSet: { "@id": id },
  }));
  return [
    { "@type": "DefinedTermSet", "@id": id, name, hasDefinedTerm: terms.map((term) => ({ "@id": term["@id"] })) },
    ...terms,
  ];
}

export function tnvCertificationDefinedTerm(description: string) {
  return {
    "@type": "DefinedTerm",
    "@id": `${siteSettings.url}/#tnv-certification`,
    name: siteSettings.brandName,
    description,
    url: siteSettings.url,
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: organization.name,
    alternateName: organization.shortName,
    url: organization.url,
    description: organization.description,
    logo: {
      "@type": "ImageObject",
      url: new URL(organization.logo.url, siteSettings.url).toString(),
      width: organization.logo.width,
      height: organization.logo.height,
    },
    image: new URL(organization.logo.url, siteSettings.url).toString(),
    email: organization.contact.email,
    telephone: organization.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: organization.contact.address.street,
      addressLocality: organization.contact.address.city,
      addressRegion: organization.contact.address.province,
      postalCode: organization.contact.address.postalCode,
      addressCountry: organization.contact.address.countryCode,
    },
    sameAs: [...organization.sameAs],
  };
}

/** Escape `<` so a JSON-LD script block cannot be closed by injected data. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export interface ServiceStructuredDataInput {
  name: string;
  /** Intro paragraph — the on-page description that explains the service. */
  description: string;
  /** SEO meta description for the WebPage node; falls back to description. */
  metaDescription?: string;
  path: string;
  image?: string;
  serviceType?: string;
  category?: string;
  lang?: string;
  /** Visible page blocks; only FAQ/HowTo/content-section nodes with real content are emitted. */
  blocks?: PageBlock[];
}

/**
 * JSON-LD graph for a visible, published service page.
 * Service is the primary entity; WebPage/BreadcrumbList and supported block nodes
 * (FAQPage, HowTo, WebPageElement) are included only when backed by rendered content.
 */
export function servicePageJsonLd(input: ServiceStructuredDataInput) {
  const url = new URL(input.path, siteSettings.url).toString();
  const serviceId = `${url}#service`;
  const breadcrumbId = `${url}#breadcrumb`;
  const pageId = `${url}#webpage`;
  const homeCrumb = siteCrumb("/", input.lang);
  const servicesCrumb = siteCrumb("/services/", input.lang);
  const { entities: blockEntities, pageParts } = blockGraphNodes(input.blocks ?? [], url, input.name);
  const pageDescription = input.metaDescription ?? input.description;

  const service: Record<string, unknown> = {
    "@type": "Service",
    "@id": serviceId,
    name: input.name,
    description: input.description,
    url,
    provider: { "@id": ORGANIZATION_ID },
  };
  if (input.image) service.image = new URL(input.image, siteSettings.url).toString();
  if (input.serviceType) service.serviceType = input.serviceType;
  if (input.category) service.category = input.category;

  return [
    {
      "@type": "WebPage",
      "@id": pageId,
      url,
      name: input.name,
      description: pageDescription,
      ...(pageParts.length ? { hasPart: pageParts } : {}),
    },
    service,
    ...blockEntities,
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: homeCrumb.label, item: homeCrumb.href === "/" ? siteSettings.url : new URL(homeCrumb.href, siteSettings.url).toString() },
        { "@type": "ListItem", position: 2, name: servicesCrumb.label, item: new URL(servicesCrumb.href, siteSettings.url).toString() },
        { "@type": "ListItem", position: 3, name: input.name, item: url },
      ],
    },
  ];
}

/** CollectionPage graph for the service directory, using only visible entries. */
export function serviceIndexJsonLd(
  services: Array<{ name: string; path: string; description: string }>,
  page?: { name?: string; description?: string; lang?: string },
) {
  const lang = page?.lang === "en" ? "en" : "id";
  const url = new URL(lang === "en" ? "/en/services/" : "/services/", siteSettings.url).toString();
  return [
    {
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: page?.name ?? (lang === "en" ? "Services" : "Layanan"),
      description: page?.description ?? (lang === "en"
        ? "Certification and assessment services."
        : "Daftar layanan yang tersedia."),
    },
    {
      "@type": "ItemList",
      "@id": `${url}#itemlist`,
      itemListElement: services.map((service, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Service",
          name: service.name,
          description: service.description,
          url: new URL(service.path, siteSettings.url).toString(),
          provider: { "@id": ORGANIZATION_ID },
        },
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: lang === "en" ? "Home" : "Beranda",
          item: new URL(lang === "en" ? "/en/" : "/", siteSettings.url).toString(),
        },
        { "@type": "ListItem", position: 2, name: lang === "en" ? "Services" : "Layanan", item: url },
      ],
    },
  ];
}

/** One valid JSON-LD document containing the canonical organization and page graph. */
export function pageJsonLdGraph(additionalEntities: unknown[] = []) {
  const organizationNode: Record<string, unknown> = { ...organizationJsonLd() };
  delete organizationNode["@context"];
  return {
    "@context": "https://schema.org",
    "@graph": [organizationNode, ...additionalEntities],
  };
}

/** Section-level entities whose @id matches the rendered section anchor. */
function blockGraphNodes(
  blocks: PageBlock[],
  url: string,
  fallbackName: string,
): { entities: Array<Record<string, unknown>>; pageParts: Array<{ "@id": string }> } {
  const entities: Array<Record<string, unknown>> = [];
  const pageParts: Array<{ "@id": string }> = [];

  blocks.forEach((block, index) => {
    const id = `${url}#${blockAnchorId(block, index)}`;

    if (block.type === "content-section") {
      if (block.schema === "ItemList") {
        if (!block.items?.length) return;
        entities.push({
          "@type": "ItemList",
          "@id": id,
          name: block.title ?? block.eyebrow ?? fallbackName,
          ...(block.description ? { description: block.description } : {}),
          numberOfItems: block.items.length,
          itemListElement: block.items.map((item, itemIndex) => ({
            "@type": "ListItem",
            position: itemIndex + 1,
            name: item.title,
            description: item.description,
          })),
        });
        return;
      }

      const items = block.items?.length
        ? block.items.map((item) => ({
            "@type": "CreativeWork",
            name: item.title,
            description: item.description,
          }))
        : undefined;
      entities.push({
        "@type": "WebPageElement",
        "@id": id,
        name: block.title ?? block.eyebrow ?? fallbackName,
        ...(block.description ? { description: block.description } : {}),
        ...(items ? { hasPart: items } : {}),
      });
      pageParts.push({ "@id": id });
    } else if (block.type === "faq" && Array.isArray(block.items) && block.items.length) {
      entities.push({
        "@type": "FAQPage",
        "@id": id,
        mainEntity: block.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      });
    } else if (block.type === "howto" && Array.isArray(block.steps) && block.steps.length) {
      entities.push({
        "@type": "HowTo",
        "@id": id,
        name: block.title ?? fallbackName,
        step: block.steps.map((step, stepIndex) => ({
          "@type": "HowToStep",
          position: stepIndex + 1,
          name: step.title,
          text: step.description,
          ...(step.image?.src ? { image: new URL(step.image.src, siteSettings.url).toString() } : {}),
        })),
      });
    }
  });

  return { entities, pageParts };
}

export interface TrainingStructuredDataInput {
  name: string;
  /** Intro paragraph — the on-page description that explains the training. */
  description: string;
  /** SEO meta description for the WebPage node; falls back to description. */
  metaDescription?: string;
  path: string;
  image?: string;
  lang?: string;
  blocks: PageBlock[];
  relatedServices?: Array<{ name: string; description: string; path: string }>;
  schedules?: Array<{
    slug: string;
    startDate?: string;
    endDate?: string;
    locationType?: "offline" | "online" | "hybrid";
    venueId?: string;
    price?: number;
    currency?: string;
  }>;
}

/** Connected JSON-LD graph generated from published training content and schedules. */
export function trainingPageJsonLd(input: TrainingStructuredDataInput) {
  const url = new URL(input.path, siteSettings.url).toString();
  const lang = input.lang === "en" ? "en" : "id";
  const courseId = `${url}#course`;
  const termId = `${url}#defined-term`;
  const breadcrumbId = `${url}#breadcrumb`;
  const entities: Array<Record<string, unknown>> = [];
  const pageParts: Array<{ "@id": string }> = [];
  const pageDescription = input.metaDescription ?? input.description;

  const relatedServices = (input.relatedServices ?? []).map((service) => {
    const serviceUrl = new URL(service.path, siteSettings.url).toString();
    const id = `${serviceUrl}#service`;
    entities.push({
      "@type": "Service",
      "@id": id,
      name: service.name,
      description: service.description,
      url: serviceUrl,
      provider: { "@id": ORGANIZATION_ID },
    });
    return { "@id": id };
  });

  const instances = (input.schedules ?? [])
    .filter((schedule) => Boolean(schedule.startDate && schedule.endDate))
    .map((schedule) => {
      const id = `${url}#course-instance-${schedule.slug}`;
      const instance: Record<string, unknown> = {
        "@type": "CourseInstance",
        "@id": id,
        name: input.name,
        startDate: schedule.startDate,
        endDate: schedule.endDate,
        url,
      };
      const locationType = schedule.locationType ?? "offline";
      instance.courseMode = locationType === "offline" ? "inPerson" : locationType === "online" ? "online" : "blended";
      if (locationType !== "online") {
        const venue = resolveTrainingVenue(schedule.venueId);
        instance.location = {
          "@type": "Place",
          name: venue.name,
          address: {
            "@type": "PostalAddress",
            streetAddress: venue.address.street,
            addressLocality: venue.address.city,
            addressRegion: venue.address.province,
            postalCode: venue.address.postalCode,
            addressCountry: venue.address.countryCode,
          },
        };
      }
      if (schedule.price !== undefined && schedule.currency) {
        instance.offers = { "@type": "Offer", price: schedule.price, priceCurrency: schedule.currency, url };
      }
      entities.push(instance);
      return { "@id": id };
    });

  entities.push({
    "@type": "Course",
    "@id": courseId,
    name: input.name,
    description: input.description,
    url,
    provider: { "@id": ORGANIZATION_ID },
    inLanguage: input.lang ?? "id",
    ...(input.image ? { image: new URL(input.image, siteSettings.url).toString() } : {}),
    ...(relatedServices.length ? { about: relatedServices } : {}),
    ...(instances.length ? { hasCourseInstance: instances } : {}),
  });

  entities.push({
    "@type": "DefinedTerm",
    "@id": termId,
    name: input.name,
    description: input.description,
    url,
  });

  const { entities: blockEntities, pageParts: blockParts } = blockGraphNodes(input.blocks, url, input.name);
  entities.push(...blockEntities);
  pageParts.push(...blockParts);

  const homeCrumb = siteCrumb("/", lang);
  const trainingsCrumb = siteCrumb("/trainings/", lang);

  entities.push(
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: input.name,
      description: pageDescription,
      inLanguage: lang,
      ...(pageParts.length ? { hasPart: pageParts } : {}),
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: homeCrumb.label, item: homeCrumb.href === "/" ? siteSettings.url : new URL(homeCrumb.href, siteSettings.url).toString() },
        { "@type": "ListItem", position: 2, name: trainingsCrumb.label, item: new URL(trainingsCrumb.href, siteSettings.url).toString() },
        { "@type": "ListItem", position: 3, name: input.name, item: url },
      ],
    },
  );
  return entities;
}

export interface TrainingIndexStructuredDataInput {
  name: string;
  description: string;
  metaDescription?: string;
  path: string;
  image?: string;
  lang: "id" | "en";
  definedTerms?: Array<{ title: string; description: string }>;
  definedTermsName?: string;
  trainings: Array<{ name: string; description: string; path: string; image?: string }>;
}

/**
 * CollectionPage graph for the training catalogue index (/trainings/ and
 * /en/trainings/). Emits a single ItemList of Course nodes; dated schedule
 * Events live on the canonical /schedules/ archive pages to avoid competing
 * ItemList nodes on the same URL.
 */
export function trainingIndexPageJsonLd(input: TrainingIndexStructuredDataInput) {
  const url = new URL(input.path, siteSettings.url).toString();
  const pageId = `${url}#webpage`;
  const breadcrumbId = `${url}#breadcrumb`;
  const itemListId = `${url}#training-list`;
  const entities: Array<Record<string, unknown>> = [];
  const courseListItems: Array<Record<string, unknown>> = [];

  for (const training of input.trainings) {
    const courseUrl = new URL(training.path, siteSettings.url).toString();
    const courseId = `${courseUrl}#course`;
    entities.push({
      "@type": "Course",
      "@id": courseId,
      name: training.name,
      description: training.description,
      url: courseUrl,
      ...(training.image ? { image: new URL(training.image, siteSettings.url).toString() } : {}),
      provider: { "@id": ORGANIZATION_ID },
      inLanguage: input.lang,
    });
    courseListItems.push({
      "@type": "ListItem",
      position: courseListItems.length + 1,
      item: { "@id": courseId },
    });
  }

  if (courseListItems.length > 0) {
    entities.push({
      "@type": "ItemList",
      "@id": itemListId,
      name: input.name,
      numberOfItems: courseListItems.length,
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      itemListElement: courseListItems,
    });
  }

  entities.push(...definedTermSetNodes(
    `${url}#training-defined-terms`,
    input.definedTermsName ?? input.name,
    `${url}#defined-term`,
    input.definedTerms ?? [],
  ));

  const homeCrumb = siteCrumb("/", input.lang);
  const trainingsCrumb = siteCrumb("/trainings/", input.lang);
  const collectionPage: Record<string, unknown> = {
    "@type": "CollectionPage",
    "@id": pageId,
    url,
    name: input.name,
    description: input.metaDescription ?? input.description,
    inLanguage: input.lang,
    publisher: { "@id": ORGANIZATION_ID },
    ...(input.image ? { image: new URL(input.image, siteSettings.url).toString() } : {}),
  };

  entities.unshift(collectionPage);
  entities.push({
    "@type": "BreadcrumbList",
    "@id": breadcrumbId,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: homeCrumb.label,
        item: new URL(homeCrumb.href, siteSettings.url).toString(),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: trainingsCrumb.label,
        item: new URL(trainingsCrumb.href, siteSettings.url).toString(),
      },
    ],
  });

  return entities;
}



export interface ScheduleStructuredDataInput {
  name: string;
  pageName?: string;
  description: string;
  metaDescription?: string;
  path: string;
  image?: string;
  lang?: string;
  startDate?: string;
  endDate?: string;
  locationType?: "offline" | "online" | "hybrid";
  venueId?: string;
  registrationStatus?: "open" | "closed" | "full" | "cancelled";
  registrationUrl?: string;
  price?: number;
  currency?: string;
  training?: { name: string; description: string; path: string };
}

function scheduleEventStatus(status?: string): string {
  if (status === "cancelled") return "https://schema.org/EventCancelled";
  return "https://schema.org/EventScheduled";
}

function scheduleAttendanceMode(locationType?: string): string {
  if (locationType === "online") return "https://schema.org/OnlineEventAttendanceMode";
  if (locationType === "hybrid") return "https://schema.org/MixedEventAttendanceMode";
  return "https://schema.org/OfflineEventAttendanceMode";
}

/** Event graph for a single published training schedule (detail page). */
export function schedulePageJsonLd(input: ScheduleStructuredDataInput) {
  const url = new URL(input.path, siteSettings.url).toString();
  const pageId = `${url}#webpage`;
  const eventId = `${url}#event`;

  const event: Record<string, unknown> = {
    "@type": "Event",
    "@id": eventId,
    name: input.name,
    description: input.description,
    eventStatus: scheduleEventStatus(input.registrationStatus),
    eventAttendanceMode: scheduleAttendanceMode(input.locationType),
    organizer: { "@id": ORGANIZATION_ID },
  };
  if (input.startDate) event.startDate = input.startDate;
  if (input.endDate) event.endDate = input.endDate;

  const locationType = input.locationType ?? "offline";
  if (locationType !== "online") {
    const venue = resolveTrainingVenue(input.venueId);
    event.location = {
      "@type": "Place",
      name: venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: venue.address.street,
        addressCountry: venue.address.countryCode,
      },
    };
  }

  if (input.training) {
    event.performer = {
      "@type": "Course",
      name: input.training.name,
      url: new URL(input.training.path, siteSettings.url).toString(),
    };
  }

  return [
    {
      "@type": "WebPage",
      "@id": pageId,
      url,
      name: input.pageName ?? input.name,
      description: input.description,
      publisher: { "@id": ORGANIZATION_ID },
      mainEntity: { "@id": eventId },
    },
    event,
  ];
}

export interface ArticleStructuredDataInput {
  name: string;
  /** Intro paragraph — the on-page description that explains the article. */
  description: string;
  /** SEO meta description for the WebPage node; falls back to description. */
  metaDescription?: string;
  path: string;
  image: string;
  lang: string;
  datePublished: string;
  dateModified: string;
  blocks: PageBlock[];
  relatedServices?: Array<{ name: string; description: string; path: string }>;
  relatedCourses?: Array<{ name: string; description: string; path: string }>;
}

/** Article graph with explicit links to the service/course entities it discusses. */
export function articlePageJsonLd(input: ArticleStructuredDataInput) {
  const url = new URL(input.path, siteSettings.url).toString();
  const articleId = `${url}#article`;
  const termId = `${url}#defined-term`;
  const pageId = `${url}#webpage`;
  const breadcrumbId = `${url}#breadcrumb`;
  const entities: Array<Record<string, unknown>> = [];
  const pageParts: Array<{ "@id": string }> = [];
  const pageDescription = input.metaDescription ?? input.description;
  const homeCrumb = siteCrumb("/", input.lang);
  const articlesCrumb = siteCrumb("/articles/", input.lang);

  for (const service of input.relatedServices ?? []) {
    const serviceUrl = new URL(service.path, siteSettings.url).toString();
    const id = `${serviceUrl}#service`;
    entities.push({
      "@type": "Service",
      "@id": id,
      name: service.name,
      description: service.description,
      url: serviceUrl,
      provider: { "@id": ORGANIZATION_ID },
    });
  }
  for (const course of input.relatedCourses ?? []) {
    const courseUrl = new URL(course.path, siteSettings.url).toString();
    const id = `${courseUrl}#course`;
    entities.push({
      "@type": "Course",
      "@id": id,
      name: course.name,
      description: course.description,
      url: courseUrl,
      provider: { "@id": ORGANIZATION_ID },
    });
  }

  entities.push({
    "@type": "Article",
    "@id": articleId,
    headline: input.name,
    name: input.name,
    description: input.description,
    url,
    image: new URL(input.image, siteSettings.url).toString(),
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    inLanguage: input.lang,
    author: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    mainEntityOfPage: url,
  });

  entities.push({
    "@type": "DefinedTerm",
    "@id": termId,
    name: input.name,
    description: input.description,
    url,
  });

  const { entities: blockEntities, pageParts: blockParts } = blockGraphNodes(input.blocks, url, input.name);
  entities.push(...blockEntities);
  pageParts.push(...blockParts);

  entities.push(
    {
      "@type": "WebPage",
      "@id": pageId,
      url,
      name: input.name,
      description: pageDescription,
      inLanguage: input.lang,
      ...(pageParts.length ? { hasPart: pageParts } : {}),
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: homeCrumb.label, item: homeCrumb.href === "/" ? siteSettings.url : new URL(homeCrumb.href, siteSettings.url).toString() },
        { "@type": "ListItem", position: 2, name: articlesCrumb.label, item: new URL(articlesCrumb.href, siteSettings.url).toString() },
        { "@type": "ListItem", position: 3, name: input.name, item: url },
      ],
    },
  );
  return entities;
}

export interface ScheduleCollectionStructuredDataInput {
  name: string;
  /** Intro paragraph — the on-page description. */
  description: string;
  /** SEO meta description for the CollectionPage node; falls back to description. */
  metaDescription?: string;
  path: string;
  image?: string;
  lang?: string;
  breadcrumbs: Array<{ label: string; href?: string }>;
  training: { name: string; path: string; description?: string; image?: string };
  blocks: PageBlock[];
  yearLinks?: Array<{ name: string; path: string; description?: string }>;
  schedules?: Array<{
    id?: number | string;
    slug: string;
    startDate?: string;
    endDate?: string;
    locationType?: "offline" | "online" | "hybrid";
    venueId?: string;
    registrationStatus?: "open" | "closed" | "full" | "cancelled";
    price?: number;
    currency?: string;
  }>;
}

/**
 * CollectionPage graph for training schedule hubs and annual calendar pages.
 * Only emits factual Event fields (mode, physical location, and offers are
 * omitted when not explicitly present in the schedule record).
 */
export function scheduleCollectionPageJsonLd(input: ScheduleCollectionStructuredDataInput) {
  const url = new URL(input.path, siteSettings.url).toString();
  const pageId = `${url}#webpage`;
  const breadcrumbId = `${url}#breadcrumb`;
  const itemListId = `${url}#itemlist`;
  const trainingUrl = new URL(input.training.path, siteSettings.url).toString();
  const entities: Array<Record<string, unknown>> = [
    {
      "@type": "Course",
      "@id": `${trainingUrl}#course`,
      name: input.training.name,
      ...(input.training.description ? { description: input.training.description } : {}),
      url: trainingUrl,
      ...(input.training.image ? { image: new URL(input.training.image, siteSettings.url).toString() } : {}),
      provider: { "@id": ORGANIZATION_ID },
      inLanguage: input.lang ?? "id",
    },
  ];
  const itemListElements: Array<Record<string, unknown>> = [];

  for (const [index, yearLink] of (input.yearLinks ?? []).entries()) {
    const itemUrl = new URL(yearLink.path, siteSettings.url).toString();
    itemListElements.push({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "WebPage",
        name: yearLink.name,
        url: itemUrl,
        ...(yearLink.description ? { description: yearLink.description } : {}),
      },
    });
  }

  const datedSchedules = (input.schedules ?? []).filter((schedule) => Boolean(schedule.startDate));
  for (const schedule of datedSchedules) {
    const eventId = `${url}#event-${schedule.id ?? schedule.slug}`;
    const event: Record<string, unknown> = {
      "@type": "Event",
      "@id": eventId,
      name: `${input.training.name} — ${schedule.startDate}`,
      description: input.description,
      url,
      startDate: schedule.startDate,
      ...(schedule.endDate ? { endDate: schedule.endDate } : {}),
      inLanguage: input.lang ?? "id",
      eventStatus: scheduleEventStatus(schedule.registrationStatus),
      organizer: { "@id": ORGANIZATION_ID },
      ...(input.training.image ? { image: new URL(input.training.image, siteSettings.url).toString() } : {}),
    };
    if (schedule.locationType) {
      event.eventAttendanceMode = scheduleAttendanceMode(schedule.locationType);
      if (schedule.locationType !== "online") {
        const venue = resolveTrainingVenue(schedule.venueId);
        event.location = {
          "@type": "Place",
          name: venue.name,
          address: {
            "@type": "PostalAddress",
            streetAddress: venue.address.street,
            addressLocality: venue.address.city,
            addressRegion: venue.address.province,
            postalCode: venue.address.postalCode,
            addressCountry: venue.address.countryCode,
          },
        };
      }
    }
    if (schedule.price !== undefined && schedule.currency) {
      event.offers = {
        "@type": "Offer",
        price: schedule.price,
        priceCurrency: schedule.currency,
        url,
      };
    }
    entities.push(event);
  }

  if (itemListElements.length > 0) {
    entities.push({
      "@type": "ItemList",
      "@id": itemListId,
      itemListElement: itemListElements,
    });
  }

  const { entities: blockEntities, pageParts } = blockGraphNodes(input.blocks, url, input.name);
  entities.push(...blockEntities);
  entities.push(...definedTermSetNodes(
    `${url}#schedule-defined-terms`,
    input.name,
    `${url}#defined-term`,
    [{ title: input.name, description: input.description }],
  ));

  const collectionPage: Record<string, unknown> = {
    "@type": "CollectionPage",
    "@id": pageId,
    url,
    name: input.name,
    description: input.metaDescription ?? input.description,
    inLanguage: input.lang ?? "id",
    publisher: { "@id": ORGANIZATION_ID },
    ...(input.image ? { image: new URL(input.image, siteSettings.url).toString() } : {}),
    ...(pageParts.length > 0 ? { hasPart: pageParts } : {}),
  };

  entities.unshift(collectionPage);
  entities.push({
    "@type": "BreadcrumbList",
    "@id": breadcrumbId,
    itemListElement: input.breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      item: crumb.href ? new URL(crumb.href, siteSettings.url).toString() : url,
    })),
  });

  return entities;
}

export interface ScheduleArchiveStructuredDataInput {
  name: string;
  description: string;
  metaDescription?: string;
  path: string;
  image?: string;
  lang: "id" | "en";
  page: number;
  definedTerms?: Array<{ title: string; description: string }>;
  definedTermsName?: string;
  items: Array<{
    schedule: {
      id?: number | string;
      slug: string;
      startDate?: string;
      endDate?: string;
      locationType?: "offline" | "online" | "hybrid";
      venueId?: string;
      registrationStatus?: "open" | "closed" | "full" | "cancelled";
      registrationUrl?: string;
      schedulePagePath?: string;
      price?: number;
      currency?: string;
    };
    training: { title: string; path: string; image?: string };
  }>;
}

/**
 * CollectionPage graph for paginated training schedule archives (/schedules/,
 * /schedules/page/N/, /en/schedules/, /en/schedules/page/N/).
 * Only emits factual Event fields and links Event URLs/@ids to existing
 * same-language schedule pages (falling back to the current archive page URL
 * with `#event-<id>` when no dedicated page exists).
 */
export function scheduleArchivePageJsonLd(input: ScheduleArchiveStructuredDataInput) {
  const url = new URL(input.path, siteSettings.url).toString();
  const pageId = `${url}#webpage`;
  const breadcrumbId = `${url}#breadcrumb`;
  const entities: Array<Record<string, unknown>> = [];
  const courses = new Map<string, Record<string, unknown>>();

  for (const item of input.items) {
    const schedule = item.schedule;
    if (!schedule.startDate) continue;

    const courseUrl = new URL(item.training.path, siteSettings.url).href;
    const courseId = `${courseUrl}#course`;
    if (!courses.has(courseId)) {
      courses.set(courseId, {
        "@type": "Course",
        "@id": courseId,
        name: item.training.title,
        url: courseUrl,
        inLanguage: input.lang,
        provider: { "@id": ORGANIZATION_ID },
      });
    }

    const hasLocalizedSchedulePage = Boolean(
      schedule.schedulePagePath &&
      (input.lang === "en"
        ? schedule.schedulePagePath.startsWith("/en/")
        : !schedule.schedulePagePath.startsWith("/en/")),
    );
    const eventBaseUrl = hasLocalizedSchedulePage
      ? new URL(schedule.schedulePagePath!, siteSettings.url).toString()
      : url;
    const eventId = `${eventBaseUrl}#event-${schedule.id ?? schedule.slug}`;
    const hasRange = Boolean(schedule.endDate && schedule.endDate !== schedule.startDate);
    const description = input.lang === "en"
      ? hasRange
        ? `Schedule for ${item.training.title} from ${schedule.startDate} to ${schedule.endDate}.`
        : `Schedule for ${item.training.title} on ${schedule.startDate}.`
      : hasRange
        ? `Jadwal ${item.training.title} pada ${schedule.startDate} hingga ${schedule.endDate}.`
        : `Jadwal ${item.training.title} pada ${schedule.startDate}.`;

    const event: Record<string, unknown> = {
      "@type": "Event",
      "@id": eventId,
      name: `${item.training.title} — ${schedule.startDate}`,
      description,
      url: eventBaseUrl,
      startDate: schedule.startDate,
      ...(schedule.endDate ? { endDate: schedule.endDate } : {}),
      inLanguage: input.lang,
      eventStatus: scheduleEventStatus(schedule.registrationStatus),
      organizer: { "@id": ORGANIZATION_ID },
      ...(item.training.image ? { image: new URL(item.training.image, siteSettings.url).toString() } : {}),
    };

    if (schedule.locationType) {
      event.eventAttendanceMode = scheduleAttendanceMode(schedule.locationType);
      if (schedule.locationType !== "online") {
        const venue = resolveTrainingVenue(schedule.venueId);
        event.location = {
          "@type": "Place",
          name: venue.name,
          address: {
            "@type": "PostalAddress",
            streetAddress: venue.address.street,
            addressLocality: venue.address.city,
            addressRegion: venue.address.province,
            postalCode: venue.address.postalCode,
            addressCountry: venue.address.countryCode,
          },
        };
      }
    }

    if (schedule.price !== undefined && schedule.currency) {
      event.offers = {
        "@type": "Offer",
        price: schedule.price,
        priceCurrency: schedule.currency,
        url: schedule.registrationUrl ?? eventBaseUrl,
      };
    }

    entities.push(event);
  }

  if (courses.size) {
    entities.push(...courses.values(), {
      "@type": "ItemList",
      "@id": `${url}#itemlist`,
      numberOfItems: courses.size,
      itemListElement: [...courses.keys()].map((id, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: { "@id": id },
      })),
    });
  }

  entities.push(...definedTermSetNodes(
    `${url}#schedule-defined-terms`,
    input.definedTermsName ?? input.name,
    `${url}#defined-term`,
    input.definedTerms ?? [],
  ));

  const homeCrumb = siteCrumb("/", input.lang);
  const schedulesCrumb = siteCrumb("/schedules/", input.lang);
  const breadcrumbItems: Array<Record<string, unknown>> = [
    {
      "@type": "ListItem",
      position: 1,
      name: homeCrumb.label,
      item: new URL(homeCrumb.href, siteSettings.url).toString(),
    },
    {
      "@type": "ListItem",
      position: 2,
      name: schedulesCrumb.label,
      item: new URL(schedulesCrumb.href, siteSettings.url).toString(),
    },
  ];
  if (input.page > 1) {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 3,
      name: input.lang === "en" ? `Page ${input.page}` : `Halaman ${input.page}`,
      item: url,
    });
  }

  const collectionPage: Record<string, unknown> = {
    "@type": "CollectionPage",
    "@id": pageId,
    url,
    name: input.name,
    description: input.metaDescription ?? input.description,
    inLanguage: input.lang,
    publisher: { "@id": ORGANIZATION_ID },
    ...(input.image ? { image: new URL(input.image, siteSettings.url).toString() } : {}),
  };

  entities.unshift(collectionPage);
  entities.push({
    "@type": "BreadcrumbList",
    "@id": breadcrumbId,
    itemListElement: breadcrumbItems,
  });

  return entities;
}

export function trainingVenuePlacesJsonLd(pageUrl: string): Record<string, unknown>[] {
  const url = new URL(pageUrl, siteSettings.url).toString();
  return trainingVenueIds.map((id) => {
    const venue = trainingVenues[id];
    return {
      "@type": "Place",
      "@id": `${url}#venue-${venue.id}`,
      name: venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: venue.address.street,
        addressLocality: venue.address.city,
        addressRegion: venue.address.province,
        postalCode: venue.address.postalCode,
        addressCountry: venue.address.countryCode,
      },
    };
  });
}

// Compatibility builders retained for pages from the JSON-LD research branch.
// New routes should prefer the typed *PageJsonLd helpers above.
export function createPageGraph(input: {
  url: string;
  title: string;
  description: string;
  pageType?: string;
  primaryEntity?: Record<string, unknown>;
  extraEntities?: Record<string, unknown>[];
}): Record<string, unknown> {
  const url = new URL(input.url, siteSettings.url).toString();
  const organizationNode: Record<string, unknown> = { ...organizationJsonLd() };
  delete organizationNode["@context"];
  const pageType = input.pageType && input.pageType !== "WebPage"
    ? [input.pageType, "WebPage"]
    : "WebPage";
  const graph: Record<string, unknown>[] = [
    organizationNode,
    {
      "@type": pageType,
      "@id": `${url}#webpage`,
      url,
      name: input.title,
      description: input.description,
      publisher: { "@id": ORGANIZATION_ID },
    },
  ];
  if (input.primaryEntity) graph.push(input.primaryEntity);
  if (input.extraEntities?.length) graph.push(...input.extraEntities);
  return { "@context": "https://schema.org", "@graph": graph };
}

export function createArticleGraph(input: {
  url: string;
  title: string;
  description: string;
  pubDate: string;
  updatedDate: string;
  author: string;
  image?: string;
  lang?: "id" | "en";
  definedTerm: { name: string; description: string };
}): Record<string, unknown> {
  const url = new URL(input.url, siteSettings.url).toString();
  const articleId = `${url}#article`;
  const termId = `${url}#defined-term`;
  const graph = createPageGraph({
    url,
    title: input.title,
    description: input.description,
    primaryEntity: {
      "@type": "Article",
      "@id": articleId,
      headline: input.title,
      description: input.description,
      url,
      mainEntityOfPage: url,
      datePublished: input.pubDate,
      dateModified: input.updatedDate,
      author: { "@id": ORGANIZATION_ID },
      publisher: { "@id": ORGANIZATION_ID },
      inLanguage: input.lang ?? "id",
      ...(input.image ? { image: new URL(input.image, siteSettings.url).href } : {}),
    },
  });
  (graph["@graph"] as Record<string, unknown>[]).push({
    "@type": "DefinedTerm",
    "@id": termId,
    name: input.definedTerm.name,
    description: input.definedTerm.description,
    url,
  });
  return graph;
}

export function createServiceGraph(input: {
  url: string;
  title: string;
  description: string;
  service: { id?: string; name: string; description: string; url: string };
}): Record<string, unknown> {
  return createPageGraph({
    url: input.url,
    title: input.title,
    description: input.description,
    primaryEntity: {
      "@type": "Service",
      "@id": input.service.id ?? `${input.url}#service`,
      name: input.service.name,
      description: input.service.description,
      url: input.service.url,
      provider: { "@id": ORGANIZATION_ID },
    },
  });
}

export function createCourseGraph(input: {
  url: string;
  title: string;
  description: string;
  course: {
    name: string;
    description: string;
    url: string;
    image?: string;
    instances?: Array<{ startDate: string; endDate: string; mode?: string; venue?: { name: string; address: string } }>;
    faqs?: Array<{ question: string; answer: string }>;
  };
  howTo?: { name: string; description: string; steps: Array<{ name: string; text: string }> };
  scheduleItems?: Array<{
    name: string;
    description: string;
    url: string;
    startDate: string;
    endDate: string;
    image?: string;
    venue?: { name: string; address: string };
  }>;
}): Record<string, unknown> {
  const courseId = `${input.url}#course`;
  const graph = createPageGraph({
    url: input.url,
    title: input.title,
    description: input.description,
    primaryEntity: {
      "@type": "Course",
      "@id": courseId,
      name: input.course.name,
      description: input.course.description,
      url: input.course.url,
      ...(input.course.image ? { image: new URL(input.course.image, siteSettings.url).href } : {}),
      provider: { "@id": ORGANIZATION_ID },
      inLanguage: "id-ID",
      ...(input.course.instances?.length
        ? {
            hasCourseInstance: input.course.instances.map((instance) => ({
              "@type": "CourseInstance",
              ...(instance.mode ? { courseMode: instance.mode } : {}),
              startDate: instance.startDate,
              endDate: instance.endDate,
              ...(instance.venue
                ? { location: { "@type": "Place", name: instance.venue.name, address: { "@type": "PostalAddress", streetAddress: instance.venue.address, addressCountry: "ID" } } }
                : {}),
            })),
          }
        : {}),
    },
  });
  if (input.course.faqs?.length) {
    (graph["@graph"] as Record<string, unknown>[]).push({
      "@type": "FAQPage",
      "@id": `${input.url}#faq`,
      mainEntity: input.course.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    });
  }
  if (input.howTo?.steps.length) {
    (graph["@graph"] as Record<string, unknown>[]).push({
      "@type": "HowTo",
      "@id": `${input.url}#howto-registration`,
      name: input.howTo.name,
      description: input.howTo.description,
      step: input.howTo.steps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.name,
        text: step.text,
      })),
    });
  }
  if (input.scheduleItems?.length) {
    (graph["@graph"] as Record<string, unknown>[]).push({
      "@type": "ItemList",
      "@id": `${input.url}#schedule-list`,
      name: "Training schedule",
      numberOfItems: input.scheduleItems.length,
      itemListElement: input.scheduleItems.map((schedule, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Event",
          "@id": `${new URL(schedule.url, siteSettings.url).toString()}#event-${index + 1}`,
          name: schedule.name,
          description: schedule.description,
          url: new URL(schedule.url, siteSettings.url).toString(),
          startDate: schedule.startDate,
          endDate: schedule.endDate,
          eventStatus: "https://schema.org/EventScheduled",
          organizer: { "@id": ORGANIZATION_ID },
          ...(schedule.image ? { image: new URL(schedule.image, siteSettings.url).toString() } : {}),
          ...(schedule.venue ? { location: { "@type": "Place", name: schedule.venue.name, address: { "@type": "PostalAddress", streetAddress: schedule.venue.address, addressCountry: "ID" } } } : {}),
        },
      })),
    });
  }
  return graph;
}
