import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'Memorea - Premium Canva Templates',
    template: '%s | Memorea',
  },
  description: 'Marketplace for premium Canva templates. Professional designs for social media, presentations, documents, and more.',
  keywords: ['canva', 'templates', 'design', 'social media', 'presentations', 'marketing', 'resume'],
  authors: [{ name: 'Memorea Team', url: 'https://memorea.com' }],
  creator: 'Memorea',
  publisher: 'Memorea',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: 'https://memorea.com',
    siteName: 'Memorea',
    title: 'Memorea - Premium Canva Templates',
    description: 'Marketplace for premium Canva templates',
    images: [
      {
        url: '/og.jpg',
        width: 1200,
        height: 630,
        alt: 'Memorea - Premium Canva Templates',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Memorea - Premium Canva Templates',
    description: 'Marketplace for premium Canva templates',
    images: ['/og.jpg'],
  },
  alternates: {
    canonical: '/',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
