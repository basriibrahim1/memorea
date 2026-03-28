'use client';

import { useLocale } from '@/hooks';

interface PriceProps {
  /** Price in IDR */
  amount: number;
  className?: string;
  variant?: 'small' | 'default' | 'large' | 'xl';
  showCurrency?: boolean;
}

/**
 * Universal Price Component with automatic currency conversion
 * @param amount - Price in IDR (will be converted to USD for EN locale)
 */
export function Price({
  amount,
  className = '',
  variant = 'default',
  showCurrency = true,
}: PriceProps) {
  const { locale } = useLocale();

  // Convert IDR to USD for EN locale (1 USD = 15,000 IDR)
  const displayAmount = locale === 'en' ? amount / 15000 : amount;
  const currency = locale === 'en' ? 'USD' : 'IDR';
  const localeCode = locale === 'en' ? 'en-US' : 'id-ID';

  const formattedPrice = new Intl.NumberFormat(localeCode, {
    style: showCurrency ? 'currency' : 'decimal',
    currency: showCurrency ? currency : undefined,
    minimumFractionDigits: locale === 'en' ? 2 : 0,
    maximumFractionDigits: locale === 'en' ? 2 : 0,
  }).format(displayAmount);

  const variants = {
    small: 'text-sm',
    default: 'text-lg font-semibold',
    large: 'text-2xl font-bold',
    xl: 'text-4xl font-bold',
  };

  return (
    <span className={`${variants[variant]} ${className}`}>
      {formattedPrice}
    </span>
  );
}

/**
 * Price component that accepts prices object with USD and IDR
 */
interface PriceWithCurrencyProps {
  /** Prices object: { USD: number, IDR: number } */
  prices: {
    USD: number;
    IDR: number;
  };
  className?: string;
  variant?: 'small' | 'default' | 'large' | 'xl';
  showCurrency?: boolean;
}

export function PriceWithCurrency({
  prices,
  className = '',
  variant = 'default',
  showCurrency = true,
}: PriceWithCurrencyProps) {
  const { locale } = useLocale();

  const amount = locale === 'en' ? prices.USD : prices.IDR;
  const currency = locale === 'en' ? 'USD' : 'IDR';
  const localeCode = locale === 'en' ? 'en-US' : 'id-ID';

  const formattedPrice = new Intl.NumberFormat(localeCode, {
    style: showCurrency ? 'currency' : 'decimal',
    currency: showCurrency ? currency : undefined,
    minimumFractionDigits: locale === 'en' ? 2 : 0,
    maximumFractionDigits: locale === 'en' ? 2 : 0,
  }).format(amount);

  const variants = {
    small: 'text-sm',
    default: 'text-lg font-semibold',
    large: 'text-2xl font-bold',
    xl: 'text-4xl font-bold',
  };

  return (
    <span className={`${variants[variant]} ${className}`}>
      {formattedPrice}
    </span>
  );
}
