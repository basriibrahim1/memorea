/**
 * Get localized category label from category slug
 */
export function getCategoryLabel(category: string, locale: 'en' | 'id'): string {
  const categoryLabels: Record<string, { en: string; id: string }> = {
    all: { en: 'All Categories', id: 'Semua Kategori' },
    social: { en: 'Social Media', id: 'Media Sosial' },
    document: { en: 'Documents', id: 'Dokumen' },
    presentation: { en: 'Presentations', id: 'Presentasi' },
    marketing: { en: 'Marketing', id: 'Pemasaran' },
    resume: { en: 'Resume & CV', id: 'Resume & CV' },
  };

  const label = categoryLabels[category];
  if (!label) {
    // Return original category if not found in config
    return category;
  }

  return label[locale];
}

/**
 * Get all category labels for a locale
 */
export function getCategoryLabels(locale: 'en' | 'id'): Record<string, string> {
  const categoryLabels: Record<string, { en: string; id: string }> = {
    all: { en: 'All Categories', id: 'Semua Kategori' },
    social: { en: 'Social Media', id: 'Media Sosial' },
    document: { en: 'Documents', id: 'Dokumen' },
    presentation: { en: 'Presentations', id: 'Presentasi' },
    marketing: { en: 'Marketing', id: 'Pemasaran' },
    resume: { en: 'Resume & CV', id: 'Resume & CV' },
  };

  const result: Record<string, string> = {};
  Object.keys(categoryLabels).forEach((key) => {
    result[key] = categoryLabels[key][locale];
  });

  return result;
}
