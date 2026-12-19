import { organization } from './organization.ts';

export interface StructuredDataBreadcrumb {
  name: string;
  item: string;
}

export type StructuredDataPageType = 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage';

export interface CreatePageGraphOptions {
  url: string;
  title: string;
  description: string;
  breadcrumbs?: StructuredDataBreadcrumb[];
  pageType?: StructuredDataPageType;
  primaryEntity?: Record<string, unknown>;
  scheduleItems?: StructuredDataScheduleItem[];
  howTo?: StructuredDataHowTo;
}

export interface CreateServiceGraphOptions extends CreatePageGraphOptions {
  service: {
    id?: string;
    name: string;
    description: string;
    url: string;
  };
}

export interface StructuredDataCourseInstance {
  startDate: string;
  endDate: string;
  mode?: string;
  venue?: {
    name: string;
    address: string;
  };
}

export interface StructuredDataScheduleItem {
  name: string;
  description: string;
  url: string;
  startDate: string;
  endDate: string;
  image?: string;
  venue: {
    name: string;
    address: string;
  };
}

export interface StructuredDataHowTo {
  name: string;
  description: string;
  steps: { name: string; text: string }[];
}

export interface CreateCourseGraphOptions extends CreatePageGraphOptions {
  course: {
    name: string;
    description: string;
    url: string;
    image?: string;
    instances?: StructuredDataCourseInstance[];
    faqs?: { question: string; answer: string }[];
  };
}

export interface CreateArticleGraphOptions {
  url: string;
  title: string;
  description: string;
  pubDate: string;
  updatedDate: string;
  author: string;
  image?: string;
  definedTerm: {
    name: string;
    description: string;
  };
}

function organizationNode(url: string): Record<string, unknown> {
  const siteUrl = new URL('/', url).href;
  return {
    '@type': 'Organization',
    '@id': `${siteUrl}#organization`,
    name: organization.legalName,
    alternateName: organization.academyName,
    legalName: organization.legalName,
    url: siteUrl,
    logo: new URL(organization.logoMark, siteUrl).href,
    image: new URL(organization.logoMark, siteUrl).href,
    email: organization.email,
    telephone: organization.whatsappDisplay,
    address: {
      '@type': 'PostalAddress',
      streetAddress: organization.address,
      addressLocality: 'Jakarta Selatan',
      addressRegion: 'DKI Jakarta',
      postalCode: organization.postalCode,
      addressCountry: 'ID',
    },
  };
}

/** Membuat grafik JSON-LD (Organization, WebPage, BreadcrumbList) tanpa Event/CourseInstance. */
export function createPageGraph({
  url,
  title,
  description,
  breadcrumbs: _breadcrumbs = [],
  pageType = 'WebPage',
  primaryEntity,
  scheduleItems = [],
  howTo,
}: CreatePageGraphOptions): Record<string, unknown> {
  const graph: Record<string, unknown>[] = [organizationNode(url)];

  const webPageType = pageType === 'WebPage' ? 'WebPage' : [pageType, 'WebPage'];
  graph.push({
    '@type': webPageType,
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    publisher: { '@id': `${new URL('/', url).href}#organization` },
    ...(primaryEntity ? { mainEntity: { '@id': primaryEntity['@id'] } } : {}),
  });

  if (primaryEntity) graph.push(primaryEntity);

  if (scheduleItems.length) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${url}#schedule-list`,
      name: 'Jadwal pelatihan terdekat',
      numberOfItems: scheduleItems.length,
      itemListElement: scheduleItems.map((schedule, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Event',
          '@id': `${schedule.url}#event`,
          name: schedule.name,
          description: schedule.description,
          url: schedule.url,
          startDate: schedule.startDate,
          endDate: schedule.endDate,
          eventStatus: 'https://schema.org/EventScheduled',
          organizer: { '@id': `${new URL('/', url).href}#organization` },
          ...(schedule.image ? { image: schedule.image } : {}),
          location: {
            '@type': 'Place',
            name: schedule.venue.name,
            address: {
              '@type': 'PostalAddress',
              streetAddress: schedule.venue.address,
              addressCountry: 'ID',
            },
          },
        },
      })),
    });
  }

  if (howTo?.steps.length) {
    graph.push({
      '@type': 'HowTo',
      '@id': `${url}#howto-registration`,
      name: howTo.name,
      description: howTo.description,
      step: howTo.steps.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.name,
        text: step.text,
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Membuat grafik JSON-LD untuk program pelatihan dan jadwal yang tersedia. */
export function createCourseGraph({
  url,
  title,
  description,
  breadcrumbs = [],
  scheduleItems = [],
  howTo,
  course,
}: CreateCourseGraphOptions): Record<string, unknown> {
  const courseId = `${url}#course`;
  const graph = createPageGraph({
    url,
    title,
    description,
    breadcrumbs,
    scheduleItems,
    howTo,
    primaryEntity: {
      '@type': 'Course',
      '@id': courseId,
      name: course.name,
      description: course.description,
      url: course.url,
      ...(course.image ? { image: course.image } : {}),
      provider: { '@id': `${new URL('/', url).href}#organization` },
      inLanguage: 'id-ID',
      ...(course.instances?.length
        ? {
            hasCourseInstance: course.instances.map((instance) => ({
              '@type': 'CourseInstance',
              ...(instance.mode ? { courseMode: instance.mode } : {}),
              startDate: instance.startDate,
              endDate: instance.endDate,
              ...(instance.venue
                ? {
                    location: {
                      '@type': 'Place',
                      name: instance.venue.name,
                      address: {
                        '@type': 'PostalAddress',
                        streetAddress: instance.venue.address,
                        addressCountry: 'ID',
                      },
                    },
                  }
                : {}),
            })),
          }
        : {}),
    },
  });

  if (course.faqs?.length) {
    (graph['@graph'] as Record<string, unknown>[]).push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: course.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  return graph;
}

/** Membuat grafik JSON-LD untuk layanan (node Service, tanpa Event). */
export function createServiceGraph({
  url,
  title,
  description,
  breadcrumbs = [],
  service,
}: CreateServiceGraphOptions): Record<string, unknown> {
  const serviceId = service.id ?? `${url}#service`;
  const serviceNode: Record<string, unknown> = {
    '@type': 'Service',
    '@id': serviceId,
    name: service.name,
    description: service.description,
    url: service.url,
  };
  return createPageGraph({
    url,
    title,
    description,
    breadcrumbs,
    primaryEntity: serviceNode,
  });
}

/** Membuat grafik JSON-LD artikel dari metadata dan DefinedTerm pada frontmatter. */
export function createArticleGraph({
  url,
  title,
  description,
  pubDate,
  updatedDate,
  author,
  image,
  definedTerm,
}: CreateArticleGraphOptions): Record<string, unknown> {
  const siteUrl = new URL('/', url).href;
  const articleId = `${url}#article`;
  const termId = `${url}#defined-term`;
  const article: Record<string, unknown> = {
    '@type': 'Article',
    '@id': articleId,
    headline: title,
    description,
    url,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    datePublished: pubDate,
    dateModified: updatedDate,
    author: { '@type': 'Person', name: author },
    publisher: { '@id': `${siteUrl}#organization` },
    inLanguage: 'id-ID',
    about: { '@id': termId },
    ...(image ? { image: new URL(image, siteUrl).href } : {}),
  };

  const graph = createPageGraph({ url, title, description, primaryEntity: article });
  (graph['@graph'] as Record<string, unknown>[]).push({
    '@type': 'DefinedTerm',
    '@id': termId,
    name: definedTerm.name,
    description: definedTerm.description,
    inDefinedTermSet: { '@id': `${siteUrl}#article-defined-terms` },
  });
  return graph;
}
