export const organization = {
  academyName: 'Inti Prima Sertifikasi',
  legalName: 'PT. Inti Prima Sertifikasi',
  logoMark: '/logo.svg',
  email: 'tnvcertification25@gmail.com',
  whatsappDisplay: '+62 822-2721-7776',
  whatsappNumber: '6282227217776',
  address: 'WTC 3, Lantai 20 R30, Jl. Jendral Sudirman Kav. 29–31, Jakarta Selatan, DKI Jakarta 12920',
  postalCode: '12920',
  operatingDays: 'Senin–Jumat',
  operatingHours: '08.00–17.00 WIB',
  operatingHoursSchema: 'Mo-Fr 08:00-17:00',
} as const;

export const organizationLinks = {
  email: `mailto:${organization.email}`,
  whatsapp: `https://wa.me/${organization.whatsappNumber}`,
  map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(organization.address)}`,
} as const;
