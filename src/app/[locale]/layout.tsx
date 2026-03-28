import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthProvider } from '@/components/AuthProvider';
import { AIAgent } from '@/components/AIAgent';
import { LiveChat } from '@/components/LiveChat';
import { Toaster } from 'sonner';
import { notFound } from 'next/navigation';
import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Validate locale
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <NextIntlClientProvider messages={messages}>
              {children}
              <AIAgent />
              <LiveChat />
              <Toaster
                richColors
                position="top-right"
                duration={4000}
                visibleToasts={5}
                closeButton
                toastOptions={{
                  classNames: {
                    toast: 'group toast',
                    title: 'font-semibold text-sm',
                    description: 'text-xs text-muted-foreground',
                    actionButton: 'bg-primary text-primary-foreground h-8 px-3 text-xs',
                    cancelButton: 'bg-muted text-muted-foreground h-8 px-3 text-xs',
                    icon: 'text-lg',
                  },
                }}
              />
            </NextIntlClientProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
