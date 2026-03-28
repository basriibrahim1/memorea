'use client';

import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { Star, ShoppingCart, Heart, ArrowLeft, ExternalLink, Check, Sparkles } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ProductCard } from '@/components/ProductCard';
import { ProductService } from '@/services/productService';
import { useCartStore } from '@/stores/cartStore';
import { useWishlistStore } from '@/stores/wishlistStore';
import { useSession } from 'next-auth/react';
import { PriceWithCurrency } from '@/components/ui/price';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { LoginModal } from '@/components/LoginModal';

export default function ProductPage() {
  const t = useTranslations();
  const params = useParams();
  const router = useRouter();
  const locale = params.locale as string;
  const slug = params.slug as string;

  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { data: session, status } = useSession();
  const addItem = useCartStore((state) => state.addItem);
  const toggleItem = useWishlistStore((state) => state.toggleItem);
  const wishlistItems = useWishlistStore((state) => state.items);
  const inWishlist = product ? wishlistItems.some((item) => item.productId === product.id) : false;
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        const productData = await ProductService.getProductBySlug(slug, locale as 'en' | 'id');
        if (productData) {
          setProduct(productData);
          const related = await ProductService.getRelatedProducts(productData.id, locale as 'en' | 'id', 4);
          setRelatedProducts(related);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [slug, locale]);

  if (isLoading) {
    return (
      <>
        <Header locale={locale} />
        <main className="flex-1 container py-12">
          <div className="animate-pulse">
            <div className="h-4 w-24 bg-muted rounded mb-8" />
            <div className="grid md:grid-cols-2 gap-12">
              <div className="aspect-[4/3] bg-muted rounded-xl" />
              <div className="space-y-4">
                <div className="h-8 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/4" />
                <div className="h-20 bg-muted rounded" />
                <div className="h-12 bg-muted rounded" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Header locale={locale} />
        <main className="flex-1 container py-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-2xl font-bold mb-4">Product not found</h1>
            <Button onClick={() => router.push(`/${locale}`)} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </motion.div>
        </main>
        <Footer />
      </>
    );
  }

  const handleAddToCart = () => {
    // If still loading session, wait
    if (status === 'loading') {
      return;
    }
    
    // If not authenticated, show login modal
    if (!session?.user) {
      setShowLoginModal(true);
      return;
    }
    
    addItem(product);
    toast.success('Added to cart!', {
      description: product.title,
      action: {
        label: 'View Cart',
        onClick: () => router.push(`/${locale}/cart`),
      },
    });
  };

  const handleToggleWishlist = () => {
    // If still loading session, wait
    if (status === 'loading') {
      return;
    }
    
    // If not authenticated, show login modal
    if (!session?.user) {
      setShowLoginModal(true);
      return;
    }
    
    const wasInWishlist = inWishlist;
    toggleItem(product);
    if (wasInWishlist) {
      toast.info('Removed from wishlist', {
        description: product.title,
      });
    } else {
      toast.success('Added to wishlist!', {
        description: product.title,
        action: {
          label: 'View Wishlist',
          onClick: () => router.push(`/${locale}/wishlist`),
        },
      });
    }
  };

  const handleBuyNow = () => {
    // If still loading session, wait
    if (status === 'loading') {
      return;
    }
    
    // If not authenticated, show login modal
    if (!session?.user) {
      setShowLoginModal(true);
      return;
    }
    
    addItem(product);
    toast.success('Added to cart!', {
      description: product.title,
      action: {
        label: 'View Cart',
        onClick: () => router.push(`/${locale}/cart`),
      },
    });
    router.push(`/${locale}/cart`);
  };

  const features = [
    'Instant digital download',
    'Fully editable in Canva',
    'Commercial use allowed',
    'Lifetime access',
  ];

  return (
    <>
      <Header locale={locale} />
      
      <main className="flex-1">
        <div className="container py-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-8"
          >
            <Button
              variant="ghost"
              onClick={() => router.push(`/${locale}`)}
              className="gap-2 hover:bg-primary/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 mb-16">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="overflow-hidden border-0 shadow-2xl">
                <div className="aspect-[4/3] bg-gradient-to-br from-violet-100 via-purple-100 to-pink-100 dark:from-violet-900/30 dark:via-purple-900/30 dark:to-pink-900/30 flex items-center justify-center relative">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="text-9xl"
                  >
                    📐
                  </motion.div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                  
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="absolute bottom-4 left-4 flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 dark:bg-black/90 backdrop-blur-sm shadow-lg"
                  >
                    <Sparkles className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-semibold">Premium Template</span>
                  </motion.div>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col justify-center space-y-6"
            >
              <div className="flex items-center gap-4">
                <Badge
                  className="bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0 shadow-md"
                  variant="default"
                >
                  {product.category || 'Category'}
                </Badge>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                  <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                  <span className="text-sm font-bold">{product.rating}</span>
                </div>
              </div>

              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {product.title}
                </h1>
              </div>

              <p className="text-muted-foreground text-lg leading-relaxed">
                {product.description}
              </p>

              <div className="flex items-baseline gap-2">
                {product.prices && product.prices.length > 0 ? (
                  <PriceWithCurrency prices={{ 
                    USD: product.prices.find((p: any) => p.currency === 'USD')?.amount || 0, 
                    IDR: product.prices.find((p: any) => p.currency === 'IDR')?.amount || 0 
                  }} variant="xl" />
                ) : (
                  <PriceWithCurrency prices={{ USD: product.price / 15000, IDR: product.price }} variant="xl" />
                )}
              </div>

              <div className="flex gap-3">
                <motion.div whileTap={{ scale: 0.98 }} className="flex-1">
                  <Button
                    size="lg"
                    onClick={handleAddToCart}
                    className="w-full gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    {t('common.addToCart')}
                  </Button>
                </motion.div>

                <motion.div whileTap={{ scale: 0.9 }}>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={handleToggleWishlist}
                    className={`h-12 w-12 p-0 transition-all ${
                      inWishlist ? 'text-red-500 border-red-500' : ''
                    }`}
                  >
                    <Heart className={`h-5 w-5 ${inWishlist ? 'fill-red-500' : ''}`} />
                  </Button>
                </motion.div>
              </div>

              <motion.div whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={handleBuyNow}
                  className="w-full gap-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white shadow-lg hover:shadow-xl transition-all"
                >
                  <ExternalLink className="h-5 w-5" />
                  {t('common.buy')}
                </Button>
              </motion.div>

              <div className="pt-6 border-t">
                <h3 className="font-semibold mb-4">What&apos;s included:</h3>
                <ul className="space-y-3">
                  {features.map((feature, index) => (
                    <motion.li
                      key={feature}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <div className="flex items-center justify-center w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30">
                        <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="text-muted-foreground">{feature}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>

          {relatedProducts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">
                  {t('product.relatedProducts')}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </main>

      <Footer />
      <LoginModal open={showLoginModal} onOpenChange={setShowLoginModal} />
    </>
  );
}
