'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/hooks';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, ArrowLeft, Search, RefreshCcw } from 'lucide-react';
import { useState } from 'react';

export default function NotFoundPage() {
  const router = useRouter();
  const { locale, defaultLocale } = useLocale();
  const [isGoingBack, setIsGoingBack] = useState(false);

  const content = {
    id: {
      title: 'Halaman Tidak Ditemukan',
      description: 'Maaf, halaman yang Anda cari tidak dapat ditemukan.',
      goHome: 'Kembali ke Beranda',
      goBack: 'Kembali',
      refreshing: 'Memuat ulang...',
    },
    en: {
      title: 'Page Not Found',
      description: "Sorry, the page you're looking for doesn't exist.",
      goHome: 'Back to Home',
      goBack: 'Go Back',
      refreshing: 'Refreshing...',
    },
  };

  const t = content[locale as 'id' | 'en'] || content[defaultLocale];

  const handleGoBack = () => {
    setIsGoingBack(true);
    // Try to go back, if no history, go to home
    if (window.history.length > 1) {
      window.history.back();
      // Force reload after going back to ensure content loads
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } else {
      router.push(`/${locale || defaultLocale}`);
    }
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <AnimatePresence>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-100 via-purple-50 to-pink-100 dark:from-violet-950 dark:via-purple-950 dark:to-pink-950">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="text-center px-4"
        >
          {/* 404 Animation */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-8"
          >
            <div className="relative">
              <span className="text-[120px] md:text-[200px] font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent leading-none">
                404
              </span>
              <motion.div
                animate={{
                  rotate: [0, 10, -10, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatType: 'reverse',
                }}
                className="absolute -top-4 -right-4 text-6xl md:text-8xl"
              >
                🔍
              </motion.div>
            </div>
          </motion.div>

          {/* Content */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4"
          >
            {t.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto"
          >
            {t.description}
          </motion.p>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href={`/${locale || defaultLocale}`}>
              <Button size="lg" className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
                <Home className="h-4 w-4" />
                {t.goHome}
              </Button>
            </Link>

            <Button
              size="lg"
              variant="outline"
              onClick={handleGoBack}
              disabled={isGoingBack}
              className="gap-2"
            >
              {isGoingBack ? (
                <RefreshCcw className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowLeft className="h-4 w-4" />
              )}
              {isGoingBack ? t.refreshing : t.goBack}
            </Button>
          </motion.div>

          {/* Search Suggestion */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-12 p-6 bg-white/50 dark:bg-gray-800/50 rounded-lg backdrop-blur-sm"
          >
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
              <Search className="h-5 w-5" />
              <span className="text-sm">
                {locale === 'id'
                  ? 'Coba cari template yang Anda butuhkan'
                  : 'Try searching for the template you need'}
              </span>
            </div>
            <Link href={`/${locale || defaultLocale}`}>
              <Button variant="link" className="mt-2 text-violet-600">
                {locale === 'id' ? 'Lihat semua template' : 'Browse all templates'} →
              </Button>
            </Link>
          </motion.div>

          {/* Refresh Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-6"
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              className="gap-2 text-muted-foreground"
            >
              <RefreshCcw className="h-3 w-3" />
              {locale === 'id' ? 'Muat Ulang Halaman' : 'Refresh Page'}
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
