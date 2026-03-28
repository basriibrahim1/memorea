/**
 * Site configuration
 */
export const siteConfig = {
  name: 'Memorea',
  description: 'Premium Canva Templates Marketplace',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  keywords: ['canva', 'templates', 'design', 'marketing', 'social media'],
  author: 'Memorea Team',
  ogImage: '/og.jpg',
  links: {
    twitter: 'https://twitter.com/memorea',
    github: 'https://github.com/memorea',
  },
} as const;

/**
 * Navigation configuration
 */
export const navigationConfig = {
  mainNav: [
    {
      title: 'Home',
      href: '/',
    },
    {
      title: 'Products',
      href: '/products',
    },
    {
      title: 'Categories',
      href: '/categories',
    },
  ],
  userNav: [
    {
      title: 'Cart',
      href: '/cart',
      icon: 'shoppingCart',
    },
    {
      title: 'Wishlist',
      href: '/wishlist',
      icon: 'heart',
    },
    {
      title: 'Dashboard',
      href: '/dashboard',
      icon: 'package',
      protected: true,
    },
  ],
  adminNav: [
    {
      title: 'Admin',
      href: '/admin',
      icon: 'shield',
      adminOnly: true,
    },
  ],
} as const;

/**
 * Product categories
 */
export const categoryConfig = {
  all: {
    id: 'all',
    label: {
      en: 'All Categories',
      id: 'Semua Kategori',
    },
    icon: 'grid',
  },
  social: {
    id: 'social',
    label: {
      en: 'Social Media',
      id: 'Media Sosial',
    },
    icon: 'share',
  },
  document: {
    id: 'document',
    label: {
      en: 'Documents',
      id: 'Dokumen',
    },
    icon: 'file',
  },
  presentation: {
    id: 'presentation',
    label: {
      en: 'Presentations',
      id: 'Presentasi',
    },
    icon: 'presentation',
  },
  marketing: {
    id: 'marketing',
    label: {
      en: 'Marketing',
      id: 'Pemasaran',
    },
    icon: 'megaphone',
  },
  resume: {
    id: 'resume',
    label: {
      en: 'Resume & CV',
      id: 'Resume & CV',
    },
    icon: 'user',
  },
} as const;

export type CategoryKey = keyof typeof categoryConfig;
