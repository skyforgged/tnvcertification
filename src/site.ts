/**
 * PT. Inti Prima Sertifikasi — single source of truth for company identity
 * and shared site settings. Company-wide data must not be hardcoded elsewhere.
 */
const SITE_URL = "https://www.tnv-certification.com";

export const organization = {
  id: "organization",
  name: "PT. Inti Prima Sertifikasi",
  groupName: "TNV Group",
  slug: "pt-intiprima-sertifikasi",
  shortName: "Inti Prima Sertifikasi",
  description:
    "PT. Inti Prima Sertifikasi merupakan bagian dari TNV Group yang berfokus pada layanan sertifikasi dengan komitmen terhadap kredibilitas dan hasil yang bernilai bagi klien.",
  url: SITE_URL,
  logo: {
    url: "/logo.svg",
    width: 480,
    height: 128,
    format: "svg",
  },
  contact: {
    email: "tnvcertification25@gmail.com",
    phone: "+62 822-2721-7776",
    whatsapp: "+62 822-2721-7776",
    address: {
      street: "WTC 3, Lantai 20 R30, Jl. Jendral Sudirman Kav. 29–31",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      countryCode: "ID",
      postalCode: "12920",
    },
    addressLabels: {
      country: "Indonesia",
    },
  },
  sameAs: [],
} as const;

/**
 * Default in-person venue for training scheme events.
 * Keep venue records here so schedules, UI, and structured data share the same IDs and addresses.
 */
export const trainingVenueIds = ["ipsi-training-center", "ipsi-training-center-2"] as const;
export type TrainingVenueId = (typeof trainingVenueIds)[number];

export const trainingVenues = {
  "ipsi-training-center": {
    id: "ipsi-training-center",
    name: "IPSI Training Center",
    address: organization.contact.address,
    addressCountry: "Indonesia",
  },
  "ipsi-training-center-2": {
    id: "ipsi-training-center-2",
    name: "IPSI Training Center 2",
    address: {
      street: "Apartemen Taman Semanan Indah, Tower Anggrek, Lantai 2 unit 3, Jl. Taman Semanan Raya, Duri Kosambi",
      city: "Jakarta Barat",
      province: "DKI Jakarta",
      countryCode: "ID",
      postalCode: "11750",
    },
    addressCountry: "Indonesia",
  },
} as const satisfies Record<TrainingVenueId, {
  id: TrainingVenueId;
  name: string;
  address: {
    street: string;
    city: string;
    province: string;
    countryCode: string;
    postalCode: string;
  };
  addressCountry: string;
}>;

export const DEFAULT_TRAINING_VENUE_ID = "ipsi-training-center";

export const trainingScheduleDefaults = {
  venueId: DEFAULT_TRAINING_VENUE_ID,
  venue: trainingVenues[DEFAULT_TRAINING_VENUE_ID],
} as const;

export const siteSettings = {
  url: SITE_URL,
  brandName: "TNV Certification",
  title: "TNV Certification",
  description:
    "TNV Certification adalah penyedia layanan sertifikasi dan penilaian kesesuaian sistem manajemen dengan informasi yang jelas dan proses yang kredibel.",
  tagline: "Bagian dari TNV Group",
  defaultLanguage: "id",
  verification: {
    google: "9WEblQovs_ZTiD-JncUUOHzMc4vStLoFOQhAElFG5mI",
  },
  contentPolicy: {
    consultation: "disabled",
  },
  languages: [
    { code: "id", label: "Bahasa Indonesia" },
    { code: "en", label: "English" },
  ],
  languageSwitcher: {
    ariaLabel: { id: "Pilih bahasa", en: "Language" },
    unavailable: {
      id: "Terjemahan belum tersedia",
      en: "Translation not available",
    },
  },
  ui: {
    skipToContent: { id: "Lewati ke konten utama", en: "Skip to main content" },
    mainNavigation: { id: "Navigasi utama", en: "Main navigation" },
    logoHome: { id: "beranda", en: "home" },
    backToTop: { id: "Kembali ke atas ↑", en: "Back to top ↑" },
    relatedArticles: { id: "Artikel Terkait", en: "Related Articles" },
    footerDescription: {
      id: "PT. Inti Prima Sertifikasi melayani jasa TNV Certification secara profesional dan kredibel.",
      en: "PT. Inti Prima Sertifikasi provides professional and credible TNV Certification services.",
    },
    footerLabels: {
      keyServices: { id: "Layanan utama", en: "Key services" },
      officeContact: { id: "Kantor & kontak", en: "Office & contact" },
      phone: { id: "Telepon / WhatsApp", en: "Phone / WhatsApp" },
      email: { id: "Email", en: "Email" },
      groupAffiliation: { id: "Bagian dari TNV Group", en: "Part of TNV Group" },
    },
    serviceSlider: {
      region: {
        id: "Sorotan 5 layanan sertifikasi pilihan",
        en: "Featured 5 certification services",
      },
      prev: { id: "Layanan sebelumnya", en: "Previous service" },
      next: { id: "Layanan berikutnya", en: "Next service" },
      shuffle: { id: "Acak 5 layanan lain", en: "Shuffle 5 services" },
      detailCta: { id: "Pelajari skema ini", en: "Explore this scheme" },
      goTo: { id: "Pilih layanan", en: "Select service" },
      shuffledStatus: {
        id: "5 layanan pilihan baru ditampilkan.",
        en: "5 new featured services loaded.",
      },
    },
    heroActions: {
      whatsapp: {
        id: "Hubungi Kami via WhatsApp",
        en: "Contact us on WhatsApp",
      },
      exploreServices: { id: "Jelajahi layanan", en: "Explore services" },
      viewServiceList: { id: "Lihat daftar layanan", en: "View service list" },
    },
    heroStrip: {
      id: [
        "Sertifikasi ISO 9001",
        "ISO 14001",
        "ISO 45001",
        "ISO/IEC 27001",
        "IATF 16949",
        "ISO 22000 & FSSC 22000",
        "ISO 37001",
        "CSMS",
        "Audit & Penilaian Kesesuaian",
        "Pelatihan Auditor Internal",
      ],
      en: [
        "ISO 9001 Certification",
        "ISO 14001",
        "ISO 45001",
        "ISO/IEC 27001",
        "IATF 16949",
        "ISO 22000 & FSSC 22000",
        "ISO 37001",
        "CSMS",
        "Auditing & Conformity Assessment",
        "Internal Auditor Training",
      ],
    },
    heroRotator: {
      id: [
        "Proses audit independen dan terstruktur",
        "Standar manajemen diakui lintas industri",
        "Informasi persyaratan yang jelas dan akurat",
        "Komitmen kredibilitas penilaian kesesuaian",
      ],
      en: [
        "Independent and structured audit process",
        "Management standards across industries",
        "Clear and accurate certification requirements",
        "Credible conformity assessment commitment",
      ],
    },
  },
  footer: {
    serviceDescription: (title: string, lang: "id" | "en" = "id") =>
      lang === "en"
        ? `${organization.name} provides certification services for ${title.replace(/^(?:Sertifikasi|Certification)\s+/i, "")}.`
        : `${organization.name} menyediakan jasa sertifikasi ${title.replace(/^Sertifikasi\s+/i, "")}.`,
    trainingDescription: (title: string, lang: "id" | "en" = "id") =>
      lang === "en"
        ? `${organization.name} provides training on ${title.replace(/^(?:Pelatihan|Training)\s+/i, "")}.`
        : `${organization.name} melayani pelatihan ${title.replace(/^(?:Pelatihan|Training)\s+/i, "")}.`,
  },
} as const;

export const primaryNavigation = [
  { label: "Beranda", labelEn: "Home", href: "/", hrefEn: "/en/" },
  { label: "Layanan", labelEn: "Services", href: "/services/", hrefEn: "/en/services/" },
  { label: "CSMS", labelEn: "CSMS", href: "/csms/", hrefEn: "/en/csms/" },
  { label: "Pelatihan", labelEn: "Trainings", href: "/trainings/", hrefEn: "/en/trainings/" },
  { label: "Jadwal", labelEn: "Schedules", href: "/schedules/", hrefEn: "/en/schedules/" },
  { label: "Artikel", labelEn: "Articles", href: "/articles/", hrefEn: "/en/articles/" },
  { label: "Tentang", labelEn: "About", href: "/about-us/", hrefEn: "/en/about-us/" },
] as const;

/** Localized breadcrumb labels and hrefs for routes with an English surface. */
export const localizedCrumbs = {
  en: {
    "/": { label: "Home", href: "/en/" },
    "/services/": { label: "Services", href: "/en/services/" },
    "/csms/": { label: "CSMS", href: "/en/csms/" },
    "/trainings/": { label: "Trainings", href: "/en/trainings/" },
    "/schedules/": { label: "Schedules", href: "/en/schedules/" },
    "/articles/": { label: "Articles", href: "/en/articles/" },
    "/about-us/": { label: "About", href: "/en/about-us/" },
  },
} as const;

export const footerFeaturedServices = [
  {
    label: "Sertifikasi ISO 9001:2026",
    labelEn: "ISO 9001:2026 Certification",
    href: "/services/sertifikasi-iso-9001-2026/",
    hrefEn: "/en/services/iso-9001-2026-certification/",
  },
  {
    label: "Sertifikasi ISO 14001:2026",
    labelEn: "ISO 14001:2026 Certification",
    href: "/services/sertifikasi-iso-14001-2026/",
    hrefEn: "/en/services/iso-14001-2026-certification/",
  },
  {
    label: "Sertifikasi ISO 45001",
    labelEn: "ISO 45001 Certification",
    href: "/services/sertifikasi-iso-45001/",
    hrefEn: "/en/services/iso-45001-certification/",
  },
  {
    label: "Sertifikasi ISO/IEC 27001",
    labelEn: "ISO/IEC 27001 Certification",
    href: "/services/sertifikasi-iso-iec-27001/",
    hrefEn: "/en/services/iso-iec-27001-certification/",
  },
  {
    label: "Sertifikasi ISO 22000",
    labelEn: "ISO 22000 Certification",
    href: "/services/sertifikasi-iso-22000/",
    hrefEn: "/en/services/iso-22000-certification/",
  },
  {
    label: "Penilaian CSMS",
    labelEn: "CSMS Readiness Assessment",
    href: "/services/csms-contractor-safety-management-system/",
    hrefEn: "/en/services/contractor-safety-management-system-assessment/",
  },
] as const;

export const footerNavigation = [
  {
    title: "Mulai",
    titleEn: "Get started",
    links: [
      { label: "Beranda", labelEn: "Home", href: "/", hrefEn: "/en/" },
      { label: "Layanan", labelEn: "Services", href: "/services/", hrefEn: "/en/services/" },
      { label: "CSMS", labelEn: "CSMS", href: "/csms/", hrefEn: "/en/csms/" },
      { label: "Tentang", labelEn: "About", href: "/about-us/", hrefEn: "/en/about-us/" },
      { label: "Pelatihan", labelEn: "Trainings", href: "/trainings/", hrefEn: "/en/trainings/" },
      { label: "Jadwal pelatihan", labelEn: "Training schedules", href: "/schedules/", hrefEn: "/en/schedules/" },
    ],
  },
  {
    title: "Baca",
    titleEn: "Read",
    links: [{ label: "Artikel dan panduan", labelEn: "Articles and guides", href: "/articles/", hrefEn: "/en/articles/" }],
  },
] as const;
