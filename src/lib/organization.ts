export const organization = {
  academyName: 'Adyuta Academy',
  legalName: 'PT. Adyuta Buana Mandiri',
  logoMark: '/images/adyuta-buana-mandiri-logo-mark-48.webp',
  email: 'adyutainfo@gmail.com',
  whatsappDisplay: '+62 858-8358-3090',
  whatsappNumber: '6285883583090',
  address: 'Griya Sambirata Permai 2 No. 3, Cibeber, Cilegon, Banten 42423',
  postalCode: '42423',
  operatingDays: 'Senin–Jumat',
  operatingHours: '08.00–17.00 WIB',
  operatingHoursSchema: 'Mo-Fr 08:00-17:00',
} as const;

export const organizationLinks = {
  email: `mailto:${organization.email}`,
  whatsapp: `https://wa.me/${organization.whatsappNumber}`,
  map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(organization.address)}`,
} as const;
