/**
 * Canonical grouping for the service catalogue Bento Grid on /services/ and /en/services/.
 * Associations use stable `translationKey` values rather than inferred labels or slugs.
 */
import type { ServiceLang } from "./service-routing";

export type BentoSurface = "navy" | "mint" | "blue" | "cream" | "coral";

export interface ServiceGroupDefinition {
  id: string;
  surface: BentoSurface;
  title: Record<ServiceLang, string>;
  description: Record<ServiceLang, string>;
  keys: readonly string[];
  panorama?: {
    src: string;
    alt: Record<ServiceLang, string>;
  };
}

export const serviceGroupDefinitions: readonly ServiceGroupDefinition[] = [
  {
    id: "bento-sistem-manajemen-inti",
    surface: "navy",
    title: {
      id: "Sistem Manajemen Inti & Tata Kelola",
      en: "Core Management Systems & Governance",
    },
    description: {
      id: "Standar fundamental untuk mutu proses, integritas anti-penyuapan, kelangsungan bisnis, efisiensi energi, dan tanggung jawab sosial.",
      en: "Foundational standards for quality management, anti-bribery governance, business continuity, energy efficiency, and social accountability.",
    },
    keys: [
      "service-sertifikasi-iso-9001-2026",
      "service-sertifikasi-iso-37001",
      "service-sertifikasi-iso-22301",
      "service-sertifikasi-iso-50001",
      "service-sa8000-2026",
    ],
    panorama: {
      src: "/images/services/sistem-manajemen-inti-tata-kelola.webp",
      alt: {
        id: "Sistem Manajemen Inti & Tata Kelola adalah kerangka kerja yang menyatukan pengelolaan operasional utama organisasi (kebijakan, SOP, struktur, dan koordinasi proses) dengan mekanisme pengawasan, akuntabilitas, serta kepatuhan agar tujuan organisasi tercapai secara terarah.",
        en: "Core Management Systems & Governance is a framework that unifies an organization's core operations (policies, SOPs, structure, and process coordination) with oversight, accountability, and compliance mechanisms so organizational goals are achieved in a directed way.",
      },
    },
  },
  {
    id: "bento-k3-lingkungan-kontraktor",
    surface: "mint",
    title: {
      id: "K3, Lingkungan & Keselamatan Kontraktor",
      en: "OHS, Environment & Contractor Safety",
    },
    description: {
      id: "Skema penilaian keselamatan kerja, pengelolaan dampak lingkungan, kepatuhan SMK3 nasional, serta kesiapan kontraktor CSMS.",
      en: "Assessment schemes for occupational health and safety, environmental management, national SMK3 compliance, and CSMS contractor readiness.",
    },
    keys: [
      "service-sertifikasi-iso-45001",
      "service-sertifikasi-iso-14001-2026",
      "service-penilaian-smk3-pp50-2012",
      "service-csms-contractor-safety-management-system",
    ],
    panorama: {
      src: "/images/services/k3-lingkungan-keselamatan-kontraktor.webp",
      alt: {
        id: "K3, Lingkungan & Keselamatan Kontraktor adalah kerangka pengelolaan risiko terpadu (sering disebut HSE/SMKK/CSMS) untuk melindungi pekerja, lingkungan sekitar, dan keberlangsungan proyek sejak tahap tender hingga serah terima.",
        en: "OHS, Environment & Contractor Safety is an integrated risk management framework (often called HSE, SMKK or CSMS) for protecting workers, surrounding environments and project continuity from tender to handover.",
      },
    },
  },
  {
    id: "bento-keamanan-informasi-ti-ai",
    surface: "blue",
    title: {
      id: "Keamanan Informasi, Layanan TI & AI",
      en: "Information Security, IT Services & AI",
    },
    description: {
      id: "Sertifikasi perlindungan data, privasi informasi, manajemen layanan teknologi informasi, serta tata kelola kecerdasan artifisial.",
      en: "Certification for information security, privacy protection, IT service management, and artificial intelligence governance.",
    },
    keys: [
      "service-sertifikasi-iso-iec-27001",
      "service-sertifikasi-iso-iec-27701",
      "service-sertifikasi-iso-iec-20000-1",
      "service-sertifikasi-iso-iec-42001",
    ],
    panorama: {
      src: "/images/services/keamanan-informasi-layanan-ti-dan-ai.webp",
      alt: {
        id: "Keamanan Informasi, Layanan TI, dan AI adalah tiga pilar yang saling terhubung dalam pengelolaan teknologi modern: keamanan informasi menjaga kerahasiaan, integritas, dan ketersediaan data.",
        en: "Information Security, IT Services, and AI are three interconnected pillars of modern technology management: information security protects the confidentiality, integrity, and availability of data.",
      },
    },
  },
  {
    id: "bento-pangan-industri-khusus",
    surface: "cream",
    title: {
      id: "Keamanan Pangan & Sektor Industri Khusus",
      en: "Food Safety & Specialized Industry Sectors",
    },
    description: {
      id: "Standar rantai pasok pangan, manufaktur otomotif, perangkat alat kesehatan, dan industri dirgantara berpersyaratan ketat.",
      en: "Standards for food safety chains, automotive manufacturing, medical devices, and high-reliability aerospace operations.",
    },
    keys: [
      "service-sertifikasi-fssc-22000",
      "service-sertifikasi-iso-22000",
      "service-iatf-16949",
      "service-sertifikasi-iso-13485",
      "service-as9100-en9100",
    ],
    panorama: {
      src: "/images/services/keamanan-pangan-sektor-industri-khusus.webp",
      alt: {
        id: "Keamanan Pangan & Sektor Industri Khusus adalah kategori pengelompokan standar manajemen dan sertifikasi yang ditujukan untuk industri dengan regulasi ketat, risiko tinggi, serta persyaratan teknis yang spesifik—melampaui standar sistem manajemen umum (seperti ISO 9001).",
        en: "Food Safety & Specialized Industry Sectors is a category of management standards and certifications for industries with strict regulations, high risks, and specific technical requirements—going beyond general management system standards such as ISO 9001.",
      },
    },
  },
  {
    id: "bento-akreditasi-laboratorium",
    surface: "coral",
    title: {
      id: "Akreditasi Laboratorium",
      en: "Laboratory Accreditation",
    },
    description: {
      id: "Layanan informasi dan fasilitasi akreditasi untuk laboratorium pengujian, kalibrasi, serta laboratorium medis.",
      en: "Information and accreditation facilitation services for testing, calibration, and medical laboratories.",
    },
    keys: [
      "service-iso-iec-17025-laboratory-accreditation",
      "service-iso-15189-medical-laboratory-accreditation",
    ],
  },
];

export interface GroupedServiceItem {
  id: number;
  translationKey: string;
  title: string;
  description: string;
  href: string;
  category?: string;
}

export interface ServiceBentoGroup {
  id: string;
  surface: BentoSurface;
  title: string;
  description: string;
  items: GroupedServiceItem[];
  panorama?: ServiceGroupDefinition["panorama"];
}

export function groupServicesForBento(
  items: readonly GroupedServiceItem[],
  lang: ServiceLang,
): ServiceBentoGroup[] {
  const byKey = new Map(items.map((item) => [item.translationKey, item]));
  const consumed = new Set<string>();
  const groups: ServiceBentoGroup[] = [];

  for (const def of serviceGroupDefinitions) {
    const matched: GroupedServiceItem[] = [];
    for (const key of def.keys) {
      const found = byKey.get(key);
      if (found) {
        matched.push(found);
        consumed.add(key);
      }
    }
    if (matched.length > 0) {
      groups.push({
        id: def.id,
        surface: def.surface,
        title: def.title[lang],
        description: def.description[lang],
        items: matched,
        panorama: def.panorama,
      });
    }
  }

  const remaining = items.filter((item) => !consumed.has(item.translationKey));
  if (remaining.length > 0) {
    groups.push({
      id: "bento-layanan-lainnya",
      surface: "blue",
      title: lang === "en" ? "Other Services" : "Layanan Lainnya",
      description:
        lang === "en"
          ? "Additional conformity assessment and certification schemes."
          : "Skema penilaian kesesuaian dan sertifikasi tambahan.",
      items: remaining,
    });
  }

  return groups;
}
