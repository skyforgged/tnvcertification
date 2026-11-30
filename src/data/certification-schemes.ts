/**
 * Internal planning catalog of candidate standards/schemes.
 * `status` records approval/authorization readiness, NOT editorial publication.
 * `serviceContent` records whether informational service pages are published,
 * with `serviceIds` holding their stable Indonesian/English entry ids.
 * Editions remain null until verified against the publisher and TNCV scope.
 */
export type SchemeStatus = "planned" | "active";
export type SchemeServiceContent = "published" | "planned";

export interface CertificationScheme {
  id: string;
  designation: string;
  title: string;
  categorySlug: string;
  edition: string | null;
  status: SchemeStatus;
  serviceContent: SchemeServiceContent;
  serviceIds: readonly number[];
  verificationNote: string;
}

const pendingVerification =
  "Informational service pages are published for reference; verify current edition, official title, transition rules and TNCV authorization before claiming an approved certification offering.";

export const certificationSchemes: readonly CertificationScheme[] = [
  { id: "iso-9001", designation: "ISO 9001", title: "Quality management systems", categorySlug: "quality-management", edition: null, status: "planned", serviceContent: "published", serviceIds: [2, 9], verificationNote: pendingVerification },
  { id: "iso-14001", designation: "ISO 14001", title: "Environmental management systems", categorySlug: "environmental-management", edition: null, status: "planned", serviceContent: "published", serviceIds: [3, 4], verificationNote: pendingVerification },
  { id: "iso-45001", designation: "ISO 45001", title: "Occupational health and safety management systems", categorySlug: "occupational-health-safety", edition: null, status: "planned", serviceContent: "published", serviceIds: [6, 10], verificationNote: pendingVerification },
  { id: "iso-iec-27001", designation: "ISO/IEC 27001", title: "Information security management systems", categorySlug: "information-security-and-it", edition: null, status: "planned", serviceContent: "published", serviceIds: [7, 12], verificationNote: pendingVerification },
  { id: "iso-iec-20000-1", designation: "ISO/IEC 20000-1", title: "Service management systems", categorySlug: "information-security-and-it", edition: null, status: "planned", serviceContent: "published", serviceIds: [24, 25], verificationNote: pendingVerification },
  { id: "iso-22000", designation: "ISO 22000", title: "Food safety management systems", categorySlug: "food-safety", edition: null, status: "planned", serviceContent: "published", serviceIds: [14, 15], verificationNote: pendingVerification },
  { id: "iso-50001", designation: "ISO 50001", title: "Energy management systems", categorySlug: "energy-management", edition: null, status: "planned", serviceContent: "published", serviceIds: [8, 11], verificationNote: pendingVerification },
  { id: "iso-37001", designation: "ISO 37001", title: "Anti-bribery management systems", categorySlug: "governance-and-anti-bribery", edition: null, status: "planned", serviceContent: "published", serviceIds: [18, 19], verificationNote: pendingVerification },
  { id: "iso-22301", designation: "ISO 22301", title: "Business continuity management systems", categorySlug: "business-continuity", edition: null, status: "planned", serviceContent: "published", serviceIds: [20, 21], verificationNote: pendingVerification },
  { id: "iso-13485", designation: "ISO 13485", title: "Medical devices — Quality management systems", categorySlug: "medical-device-quality", edition: null, status: "planned", serviceContent: "published", serviceIds: [22, 23], verificationNote: pendingVerification },
  { id: "iso-iec-27701", designation: "ISO/IEC 27701", title: "Privacy information management systems", categorySlug: "privacy-information-management", edition: null, status: "planned", serviceContent: "published", serviceIds: [26, 27], verificationNote: pendingVerification },
  { id: "iso-iec-42001", designation: "ISO/IEC 42001", title: "Artificial intelligence management systems", categorySlug: "artificial-intelligence-management", edition: null, status: "planned", serviceContent: "published", serviceIds: [28, 29], verificationNote: pendingVerification },
] as const;
