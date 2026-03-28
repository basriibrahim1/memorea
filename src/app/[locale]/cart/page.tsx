'use client';

import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { ShoppingCart, Trash2, Plus, Minus, Heart, ArrowLeft, Package, Lock, Check } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useCartStore } from '@/stores/cartStore';
import { useWishlistStore } from '@/stores/wishlistStore';
import { useSession } from 'next-auth/react';
import { PriceWithCurrency } from '@/components/ui/price';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export const dynamic = 'force-dynamic';

export default function CartPage() {
  const t = useTranslations();
  const params = useParams();
  const router = useRouter();
  const locale = params.locale as string;
  const { data: session, status } = useSession();

  const items = useCartStore((state) => state.items);
  const isLoading = useCartStore((state) => state.isLoading);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const getTotal = useCartStore((state) => state.getTotal);
  const clearCart = useCartStore((state) => state.clearCart);
  const refreshCart = useCartStore((state) => state.refreshCart);
  
  const addItemToWishlist = useWishlistStore((state) => state.addItem);
  const removeItemFromWishlist = useWishlistStore((state) => state.removeItem);
  const wishlistItems = useWishlistStore((state) => state.items);
  const refreshWishlist = useWishlistStore((state) => state.refreshWishlist);

  const [showLoginModal, setShowLoginModal] = useState(false);

  // Get prices object from cart item (stored price is always in IDR)
  const getPrices = (priceIdr: number) => ({
    USD: priceIdr / 15000,
    IDR: priceIdr,
  });

  // Refresh cart when session changes OR locale changes
  useEffect(() => {
    if (status === 'authenticated') {
      refreshCart();
      refreshWishlist();
    }
  }, [status, locale]);

  const handleRemoveFromCart = async (itemId: string) => {
    await removeItem(itemId);
    toast.success('Removed from cart', {
      description: 'Item has been removed',
    });
  };

  const handleToggleWishlist = async (item: any) => {
    const inWishlist = wishlistItems.some((w) => w.productId === item.productId);
    if (inWishlist) {
      await removeItemFromWishlist(item.productId);
      toast.info('Removed from wishlist', {
        description: item.productTitle,
      });
    } else {
      await addItemToWishlist({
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
      toast.success('Added to wishlist!', {
        description: item.productTitle,
        action: {
          label: 'View',
          onClick: () => router.push(`/${locale}/wishlist`),
        },
      });
    }
  };

  const handleCheckout = () => {
    if (!session?.user) {
      setShowLoginModal(true);
      return;
    }
    router.push(`/${locale}/checkout`);
  };

  // Redirect if not authenticated
  if (status === 'unauthenticated') {
    return (
      <>
        <Header locale={locale} />
        <main className="flex-1 flex items-center justify-center py-12">
          <div className="text-center">
            <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {locale === 'id' ? 'Silakan login untuk melihat keranjang' : 'Please sign in to view your cart'}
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
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 mb-8"
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push(`/${locale}`)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{t('cart.title')}</h1>
              <p className="text-muted-foreground">
                {isLoading ? 'Loading...' : `${items.length} ${items.length === 1 ? 'item' : 'items'} in your cart`}
              </p>
            </div>
          </motion.div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <motion.div
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                transition={{ repeat: Infinity, repeatType: 'reverse', duration: 2 }}
                className="flex justify-center mb-6"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-violet-600/20 to-purple-600/20 rounded-full blur-xl" />
                  <div className="relative p-6 rounded-full bg-gradient-to-br from-violet-600/10 to-purple-600/10">
                    <ShoppingCart className="h-16 w-16 text-muted-foreground" />
                  </div>
                </div>
              </motion.div>
              <h2 className="text-2xl font-semibold mb-2">
                {t('cart.empty')}
              </h2>
              <p className="text-muted-foreground mb-6">
                {t('cart.emptyDescription')}
              </p>
              <Button onClick={() => router.push(`/${locale}`)}>
                {t('home.title')}
              </Button>
            </motion.div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <AnimatePresence mode="popLayout">
                  {items.map((item, index) => {
                    const inWishlist = wishlistItems.some((w) => w.productId === item.productId);
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20, scale: 0.9 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex gap-4">
                              <div className="h-24 w-24 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/20 dark:to-purple-900/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                <span className="text-4xl">📐</span>
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-lg mb-1 truncate">
                                  {item.productTitle}
                                </h3>
                                <p className="text-sm text-muted-foreground mb-3 line-clamp-1">
                                  {item.productDescription}
                                </p>
                                <div className="flex items-center gap-4 flex-wrap">
                                  <div className="flex items-center gap-2">
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="h-8 w-8"
                                      onClick={() =>
                                        updateQuantity(item.id, item.quantity - 1)
                                      }
                                    >
                                      <Minus className="h-3 w-3" />
                                    </Button>
                                    <motion.span 
                                      key={item.quantity}
                                      initial={{ scale: 1.2 }}
                                      animate={{ scale: 1 }}
                                      className="w-8 text-center font-semibold"
                                    >
                                      {item.quantity}
                                    </motion.span>
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="h-8 w-8"
                                      onClick={() =>
                                        updateQuantity(item.id, item.quantity + 1)
                                      }
                                    >
                                      <Plus className="h-3 w-3" />
                                    </Button>
                                  </div>
                                  <PriceWithCurrency prices={getPrices(item.productPrice)} />
                                </div>
                              </div>

                              <div className="flex flex-col gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemoveFromCart(item.id)}
                                  className="h-9 w-9 hover:bg-destructive/10 hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleToggleWishlist(item)}
                                  className={`h-9 w-9 ${inWishlist ? 'text-red-500' : ''}`}
                                >
                                  <Heart
                                    className={`h-4 w-4 ${
                                      inWishlist ? 'fill-red-500' : ''
                                    }`}
                                  />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="sticky top-24 overflow-hidden">
                  <div className="bg-gradient-to-r from-violet-600 to-purple-600 p-4">
                    <div className="flex items-center gap-2 text-white">
                      <Package className="h-5 w-5" />
                      <span className="font-semibold">Order Summary</span>
                    </div>
                  </div>
                  <CardContent className="p-6 space-y-4">
                    <div className="space-y-2">
                      {items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {item.productTitle} x {item.quantity}
                          </span>
                          <PriceWithCurrency prices={{ USD: item.productPrice * item.quantity / 15000, IDR: item.productPrice * item.quantity }} />
                        </div>
                      ))}
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">{t('cart.total')}</span>
                        <PriceWithCurrency prices={{ USD: getTotal() / 15000, IDR: getTotal() }} variant="xl" />
                      </div>
                    </div>
                    {!session?.user && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20"
                      >
                        <Lock className="h-4 w-4 text-amber-500" />
                        <span className="text-xs text-amber-500">
                          {locale === 'id' ? 'Login diperlukan untuk checkout' : 'Sign in required for checkout'}
                        </span>
                      </motion.div>
                    )}
                  </CardContent>
                  <CardFooter className="p-6 pt-0 flex flex-col gap-3">
                    <Button
                      size="lg"
                      className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                      onClick={handleCheckout}
                      disabled={!session?.user}
                    >
                      <Lock className="h-4 w-4 mr-2" />
                      {session?.user ? t('cart.checkout') : (locale === 'id' ? 'Login untuk Checkout' : 'Sign In to Checkout')}
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full"
                      onClick={() => router.push(`/${locale}`)}
                    >
                      {t('home.title')}
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
