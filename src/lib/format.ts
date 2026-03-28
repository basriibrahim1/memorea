/**
 * Exchange rate: 1 USD = 15,000 IDR
 */
const EXCHANGE_RATE = 15000;

/**
 * Convert IDR to USD
 */
export function convertIDRToUSD(idrAmount: number): number {
  return idrAmount / EXCHANGE_RATE;
}

/**
 * Convert USD to IDR
 */
export function convertUSDtoIDR(usdAmount: number): number {
  return usdAmount * EXCHANGE_RATE;
}

/**
 * Format price based on locale
 * NOTE: Price should already be converted at API level
 * This function only formats the display
 */
export function formatPrice(price: number, locale: string): string {
  if (locale === 'id') {
    return formatPriceIDR(price);
  }
  return formatPriceUSD(price);
}

/**
 * Format price in Indonesian Rupiah (IDR)
 */
export function formatPriceIDR(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(price);
}

/**
 * Format price in US Dollar (USD)
 */
export function formatPriceUSD(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

/**
 * Format number with locale
 */
export function formatNumber(num: number, locale: string = 'id-ID'): string {
  return new Intl.NumberFormat(locale).format(num);
}

/**
 * Format rating (0-5)
 */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}
