'use client';

import { useTranslations } from 'next-intl';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { CheckCircle, ExternalLink, Package, Download, Star } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { PriceWithCurrency } from '@/components/ui/price';

function SuccessContent() {
  const t = useTranslations();
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = params.locale as string;

  // Get order number from URL
  const urlOrderNumber = searchParams.get('order');
  const [orderNumber, setOrderNumber] = useState<string | null>(urlOrderNumber);
  const [orderData, setOrderData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch order from API based on order number
  useEffect(() => {
    const fetchOrder = async () => {
      if (!urlOrderNumber) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/orders/${urlOrderNumber}?locale=${locale}`);
        if (res.ok) {
          const data = await res.json();
          setOrderData(data);
          setOrderNumber(data.orderNumber);
        }
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrder();
  }, [urlOrderNumber, locale]);

  const handleAccessTemplate = (link: string) => {
    if (link) {
      window.open(link, '_blank');
    }
  };

  const handleAccessAll = () => {
    if (orderData?.items?.[0]?.canvaLink) {
      window.open(orderData.items[0].canvaLink, '_blank');
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header locale={locale} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header locale={locale} />

      <main className="flex-1">
        <div className="container py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            {/* Success Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900 mb-6"
              >
                <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
              </motion.div>

              <h1 className="text-3xl md:text-4xl font-bold mb-4">
                {t('success.title')}
              </h1>

              <p className="text-lg text-muted-foreground mb-2">
                {t('success.description')}
              </p>

              {orderNumber && (
                <p className="text-sm text-muted-foreground">
                  {t('success.orderNumber')}: <span className="font-mono font-medium">{orderNumber}</span>
                </p>
              )}
            </div>

            {/* Order Summary Card */}
            <Card className="mb-8">
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-6">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Package className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">
                      {locale === 'id' ? 'Produk Digital Anda' : 'Your Digital Products'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {locale === 'id'
                        ? 'Template Anda siap digunakan! Klik tombol di bawah untuk mengaksesnya di Canva.'
                        : 'Your templates are ready to use! Click the button below to access them in Canva.'}
                    </p>
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-3">
                  {orderData?.items?.map((item: any, index: number) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:shadow-md transition-shadow"
                    >
                      <div className="h-16 w-16 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-2xl">📐</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm mb-1 truncate">{item.productTitle || item.title}</h4>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="secondary" className="text-xs">
                            {item.productCategory || item.category || 'Category'}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>{item.rating || '5.0'}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <PriceWithCurrency prices={{ USD: item.productPrice / 15000, IDR: item.productPrice }} />
                        <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                      </div>
                      {item.canvaLink && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAccessTemplate(item.canvaLink)}
                          className="gap-1"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {locale === 'id' ? 'Akses' : 'Access'}
                        </Button>
                      )}
                    </motion.div>
                  ))}
                </div>

                {/* Total */}
                {orderData?.total && (
                  <div className="flex justify-between items-center mt-6 pt-4 border-t">
                    <span className="text-sm font-medium">
                      {locale === 'id' ? 'Total' : 'Total'}
                    </span>
                    <PriceWithCurrency prices={{ USD: orderData.total / 15000, IDR: orderData.total }} variant="large" />
                  </div>
                )}
              </CardContent>
              <CardFooter className="p-6 pt-0 flex flex-col gap-3">
                <Button
                  size="lg"
                  onClick={handleAccessAll}
                  className="w-full gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                >
                  <Download className="h-4 w-4" />
                  {locale === 'id' ? 'Akses Semua Template' : 'Access All Templates'}
                </Button>
              </CardFooter>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
              <motion.div whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => router.push(`/${locale}/dashboard`)}
                  className="gap-2"
                >
                  <Package className="h-4 w-4" />
                  {locale === 'id' ? 'Lihat Dashboard' : 'View Dashboard'}
                </Button>
              </motion.div>

              <motion.div whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => router.push(`/${locale}`)}
                  className="gap-2"
                >
                  {locale === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
                </Button>
              </motion.div>
            </div>

            {/* What's Next */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="p-6 bg-muted/50 rounded-lg"
            >
              <h4 className="font-semibold mb-4">
                {locale === 'id' ? 'Apa Selanjutnya?' : "What's Next?"}
              </h4>
              <ol className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex-shrink-0">
                    1
                  </span>
                  <span className="text-muted-foreground">
                    {locale === 'id'
                      ? 'Klik "Akses Semua Template" untuk membuka template di Canva'
                      : 'Click "Access All Templates" to open your templates in Canva'}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex-shrink-0">
                    2
                  </span>
                  <span className="text-muted-foreground">
                    {locale === 'id'
                      ? 'Sesuaikan template dengan konten Anda'
                      : 'Customize the template with your content'}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex-shrink-0">
                    3
                  </span>
                  <span className="text-muted-foreground">
                    {locale === 'id'
                      ? 'Download atau bagikan kreasi Anda'
                      : 'Download or share your creation'}
                  </span>
                </li>
              </ol>
            </motion.div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen flex-col">
        <Header locale="id" />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </main>
        <Footer />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
