'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ShoppingCart, Heart, Star, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart, useWishlist, useLocale, useAuth } from '@/hooks';
import { PriceWithCurrency } from '@/components/ui/price';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { toast } from 'sonner';
import { LoginModal } from './LoginModal';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const t = useTranslations();
  const { locale } = useLocale();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const inWishlist = isInWishlist(product.id);

  // Category from API is already the localized name
  const categoryLabel = product.category || 'All Categories';
  const categorySlug = product.categorySlug || product.category?.toLowerCase().replace(/\s+/g, '_') || 'all';

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    await addItem(product);
    toast.success(t('common.addToCart'), {
      description: product.title,
      action: {
        label: 'View Cart',
        onClick: () => (window.location.href = `/${locale}/cart`),
      },
    });
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    const wasInWishlist = inWishlist;
    toggleItem(product);

    setTimeout(() => {
      if (wasInWishlist) {
        toast.info('Removed from wishlist', { description: product.title });
      } else {
        toast.success('Added to wishlist!', {
          description: product.title,
          action: {
            label: 'View Wishlist',
            onClick: () => (window.location.href = `/${locale}/wishlist`),
          },
        });
      }
    }, 100);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -8 }}
        transition={{ duration: 0.3 }}
      >
        <Link href={`/${locale}/products/${product.slug}`}>
          <Card className="group overflow-hidden border-border/50 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 h-full flex flex-col">
            <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-muted to-muted/50">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-purple-500/5 to-pink-500/5" />

              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  initial={{ scale: 0.8 }}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ duration: 0.3 }}
                  className="text-7xl"
                >
                  📐
                </motion.div>
              </div>

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end justify-center pb-6">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  whileHover={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  <Button
                    size="sm"
                    className="gap-2 bg-white text-black hover:bg-white/90"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAddToCart(e);
                    }}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {t('common.addToCart')}
                  </Button>
                </motion.div>
              </div>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleToggleWishlist}
                className="absolute top-3 right-3 p-2.5 rounded-full bg-background/90 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all z-10"
              >
                <motion.div
                  key={inWishlist ? 'filled' : 'empty'}
                  initial={{ scale: 0.5, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                >
                  <Heart
                    className={`h-4 w-4 transition-all ${
                      inWishlist ? 'fill-red-500 text-red-500' : 'text-muted-foreground hover:text-red-500'
                    }`}
                  />
                </motion.div>
              </motion.button>

              <Badge className="absolute top-3 left-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0 shadow-lg">
                {categoryLabel}
              </Badge>

              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/60 backdrop-blur-sm">
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                <span className="text-xs font-semibold text-white">{product.rating}</span>
              </div>
            </div>

            <CardContent className="p-4 flex-1 flex flex-col">
              <h3 className="font-semibold text-lg mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                {product.title}
              </h3>

              <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                {product.description}
              </p>

              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground">{t('common.price')}</span>
                  <PriceWithCurrency prices={{ USD: product.prices?.find((p: any) => p.currency === 'USD')?.amount || product.price / 15000, IDR: product.prices?.find((p: any) => p.currency === 'IDR')?.amount || product.price }} variant="large" />
                </div>

                <motion.div
                  initial={{ x: 0 }}
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-1 text-sm font-medium text-primary"
                >
                  {t('product.viewDetails')}
                  <ArrowRight className="h-4 w-4" />
                </motion.div>
              </div>
            </CardContent>

            <CardFooter className="p-4 pt-0">
              <Button
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleAddToCart(e);
                }}
                className="w-full gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
              >
                <ShoppingCart className="h-4 w-4" />
                {t('common.addToCart')}
              </Button>
            </CardFooter>
          </Card>
        </Link>
      </motion.div>

      <LoginModal open={showLoginModal} onOpenChange={setShowLoginModal} />
    </>
  );
}
