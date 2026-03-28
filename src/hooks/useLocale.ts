'use client';

import { useParams } from 'next/navigation';
import { routing } from '@/i18n/routing';

/**
 * Hook to get current locale and locale-related utilities
 */
export function useLocale() {
  const params = useParams();
  const locale = (params?.locale as string) || routing.defaultLocale;

  const isDefaultLocale = locale === routing.defaultLocale;
  const isSupportedLocale = routing.locales.includes(locale as any);

  return {
    locale,
    defaultLocale: routing.defaultLocale,
    locales: routing.locales,
    isDefaultLocale,
    isSupportedLocale,
  };
}
