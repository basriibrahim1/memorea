export const LOCALES = [
  { code: 'en', name: 'English' },
  { code: 'id', name: 'Bahasa Indonesia' },
] as const;

export type Locale = (typeof LOCALES)[number]['code'];
