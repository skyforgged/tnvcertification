/**
 * Canonical JSON-LD entities. Organization is defined once from site.ts and
 * referenced by @id from other entity graphs (for example service pages).
 */
import { organization, siteSettings } from "../site.ts";
import { siteCrumb } from "../data/breadcrumbs.ts";
import { resolveTrainingVenue } from "../data/training-venues.ts";
import type { PageBlock } from "../data/pages";
import { blockAnchorId } from "../lib/block-ids.ts";

export const ORGANIZATION_ID = `${siteSettings.url}/#organization`;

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
      mainEntity: { "@id": serviceId },
      breadcrumb: { "@id": breadcrumbId },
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
      mainEntity: { "@id": `${url}#itemlist` },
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
  return {
    "@context": "https://schema.org",
    "@graph": [organizationJsonLd(), ...additionalEntities],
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
      const items = block.items?.length
        ? block.schema === "ItemList"
          ? {
              "@type": "ItemList",
              itemListElement: block.items.map((item, itemIndex) => ({
                "@type": "ListItem",
                position: itemIndex + 1,
                name: item.title,
                description: item.description,
              })),
            }
          : block.items.map((item) => ({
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
        ...(items
          ? block.schema === "ItemList"
            ? { mainEntity: items }
            : { hasPart: items }
          : {}),
      });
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
    } else {
      return;
    }

    pageParts.push({ "@id": id });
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
  const courseId = `${url}#course`;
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

  const { entities: blockEntities, pageParts: blockParts } = blockGraphNodes(input.blocks, url, input.name);
  entities.push(...blockEntities);
  pageParts.push(...blockParts);

  entities.push(
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: input.name,
      description: pageDescription,
      inLanguage: input.lang ?? "id",
      mainEntity: { "@id": courseId },
      breadcrumb: { "@id": breadcrumbId },
      ...(pageParts.length ? { hasPart: pageParts } : {}),
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: input.lang === "en" ? "Home" : "Beranda", item: siteSettings.url },
        { "@type": "ListItem", position: 2, name: input.lang === "en" ? "Training" : "Pelatihan", item: new URL("/trainings/", siteSettings.url).toString() },
        { "@type": "ListItem", position: 3, name: input.name, item: url },
      ],
    },
  );
  return entities;
}



export interface ScheduleStructuredDataInput {
  name: string;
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
  const breadcrumbId = `${url}#breadcrumb`;
  const lang = input.lang === "en" ? "en" : "id";
  const pageDescription = input.metaDescription ?? input.description;

  const event: Record<string, unknown> = {
    "@type": "Event",
    "@id": eventId,
    name: input.name,
    description: input.description,
    url,
    eventStatus: scheduleEventStatus(input.registrationStatus),
    eventAttendanceMode: scheduleAttendanceMode(input.locationType),
    organizer: { "@id": ORGANIZATION_ID },
  };
  if (input.startDate) event.startDate = input.startDate;
  if (input.endDate) event.endDate = input.endDate;
  if (input.image) event.image = new URL(input.image, siteSettings.url).toString();

  const locationType = input.locationType ?? "offline";
  if (locationType !== "online") {
    const venue = resolveTrainingVenue(input.venueId);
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

  if (input.training) {
    event.performer = {
      "@type": "Course",
      name: input.training.name,
      description: input.training.description,
      url: new URL(input.training.path, siteSettings.url).toString(),
      provider: { "@id": ORGANIZATION_ID },
    };
  }

  if (input.registrationUrl || (input.price !== undefined && input.currency)) {
    const offer: Record<string, unknown> = { "@type": "Offer", url: input.registrationUrl ?? url };
    if (input.price !== undefined) offer.price = input.price;
    if (input.currency) offer.priceCurrency = input.currency;
    if (input.registrationStatus === "open") offer.availability = "https://schema.org/InStock";
    if (input.registrationStatus === "full" || input.registrationStatus === "closed") offer.availability = "https://schema.org/SoldOut";
    event.offers = offer;
  }

  const homeLabel = lang === "en" ? "Home" : "Beranda";
  const schedulesLabel = lang === "en" ? "Schedules" : "Jadwal";
  const homeUrl = new URL(lang === "en" ? "/en/" : "/", siteSettings.url).toString();
  const schedulesUrl = new URL(lang === "en" ? "/en/schedules/" : "/schedules/", siteSettings.url).toString();

  return [
    {
      "@type": "WebPage",
      "@id": pageId,
      url,
      name: input.name,
      description: pageDescription,
      inLanguage: lang,
      mainEntity: { "@id": eventId },
      breadcrumb: { "@id": breadcrumbId },
    },
    event,
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: homeLabel, item: homeUrl },
        { "@type": "ListItem", position: 2, name: schedulesLabel, item: schedulesUrl },
        { "@type": "ListItem", position: 3, name: input.name, item: url },
      ],
    },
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
  const pageId = `${url}#webpage`;
  const breadcrumbId = `${url}#breadcrumb`;
  const about: Array<{ "@id": string }> = [];
  const entities: Array<Record<string, unknown>> = [];
  const pageParts: Array<{ "@id": string }> = [];
  const pageDescription = input.metaDescription ?? input.description;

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
    about.push({ "@id": id });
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
    about.push({ "@id": id });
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
    publisher: { "@id": ORGANIZATION_ID },
    mainEntityOfPage: { "@id": pageId },
    ...(about.length ? { about } : {}),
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
      mainEntity: { "@id": articleId },
      breadcrumb: { "@id": breadcrumbId },
      ...(pageParts.length ? { hasPart: pageParts } : {}),
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: input.lang === "en" ? "Home" : "Beranda", item: siteSettings.url },
        { "@type": "ListItem", position: 2, name: input.lang === "en" ? "Articles" : "Artikel", item: new URL("/articles/", siteSettings.url).toString() },
        { "@type": "ListItem", position: 3, name: input.name, item: url },
      ],
    },
  );
  return entities;
}
