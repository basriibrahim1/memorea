'use client';

import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { Heart, ShoppingCart, Trash2, Check } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useWishlistStore } from '@/stores/wishlistStore';
import { useCartStore } from '@/stores/cartStore';
import { useSession } from 'next-auth/react';
import { PriceWithCurrency } from '@/components/ui/price';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function WishlistPage() {
  const t = useTranslations();
  const params = useParams();
  const router = useRouter();
  const locale = params.locale as string;
  const { data: session, status } = useSession();

  const items = useWishlistStore((state) => state.items);
  const isLoading = useWishlistStore((state) => state.isLoading);
  const removeItem = useWishlistStore((state) => state.removeItem);
  const addItemToCart = useCartStore((state) => state.addItem);
  const refreshWishlist = useWishlistStore((state) => state.refreshWishlist);

  const [showLoginModal, setShowLoginModal] = useState(false);

  // Refresh wishlist when session changes
  useEffect(() => {
    if (status === 'authenticated') {
      refreshWishlist();
    }
  }, [status]);

  const handleRemoveFromWishlist = async (productId: string) => {
    await removeItem(productId);
    toast.success('Removed from wishlist', {
      description: 'Item has been removed',
    });
  };

  const handleMoveToCart = async (item: any) => {
    await addItemToCart({
      id: item.productId,
      slug: item.productId,
      lang: 'id',
      title: item.productTitle,
      description: item.productDescription,
      price: item.productPrice,
      rating: 5,
      category: item.productCategory,
      image: item.productImage,
      canvaLink: item.canvaLink,
    } as any);
    await removeItem(item.productId);
    toast.success('Added to cart!', {
      description: item.productTitle,
      icon: <Check className="h-4 w-4" />,
      action: {
        label: 'View Cart',
        onClick: () => router.push(`/${locale}/cart`),
      },
    });
  };

  // Redirect if not authenticated
  if (status === 'unauthenticated') {
    return (
      <>
        <Header locale={locale} />
        <main className="flex-1 flex items-center justify-center py-12">
          <div className="text-center">
            <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {locale === 'id' ? 'Silakan login untuk melihat wishlist' : 'Please sign in to view your wishlist'}
            </p>
            <Button onClick={() => setShowLoginModal(true)} className="mt-4">
              {locale === 'id' ? 'Login' : 'Sign In'}
            </Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header locale={locale} />

      <main className="flex-1">
        <div className="container py-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold mb-8"
          >
            {t('wishlist.title')}
          </motion.h1>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-64 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="flex justify-center mb-6">
                <Heart className="h-24 w-24 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">
                {t('wishlist.empty')}
              </h2>
              <p className="text-muted-foreground mb-6">
                {t('wishlist.emptyDescription')}
              </p>
              <Button onClick={() => router.push(`/${locale}`)}>
                {t('home.title')}
              </Button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence>
                {items.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="group overflow-hidden">
                      <div className="aspect-[4/3] bg-muted relative">
                        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                          <span className="text-6xl">📐</span>
                        </div>
                        {/* Heart icon - RED because item IS in wishlist */}
                        <div className="absolute top-3 right-3 flex gap-2">
                          <div className="h-8 w-8 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center">
                            <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 bg-background/90"
                            onClick={() => handleRemoveFromWishlist(item.productId)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                      
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-lg mb-1 line-clamp-1">
                          {item.productTitle}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                          {item.productDescription}
                        </p>
                        <div className="flex items-center gap-2 mb-3">
                          <Badge variant="secondary" className="text-xs">
                            {item.productCategory || 'Category'}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <PriceWithCurrency prices={{ USD: item.productPrice / 15000, IDR: item.productPrice }} variant="large" />
                        </div>
                      </CardContent>
                      
                      <CardFooter className="p-4 pt-0">
                        <Button
                          size="sm"
                          className="w-full gap-2"
                          onClick={() => handleMoveToCart(item)}
                        >
                          <ShoppingCart className="h-4 w-4" />
                          {t('common.addToCart')}
                        </Button>
                      </CardFooter>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
