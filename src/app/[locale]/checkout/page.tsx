'use client';

import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { CreditCard, Lock, CheckCircle } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCartStore } from '@/stores/cartStore';
import { useSession } from 'next-auth/react';
import { PriceWithCurrency } from '@/components/ui/price';
import { checkoutSchema } from '@/lib/validations';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { z } from 'zod';

export default function CheckoutPage() {
  const t = useTranslations();
  const params = useParams();
  const router = useRouter();
  const locale = params.locale as string;
  const { data: session, status } = useSession();

  const items = useCartStore((state) => state.items);
  const getTotal = useCartStore((state) => state.getTotal);
  const clearCart = useCartStore((state) => state.clearCart);
  const refreshCart = useCartStore((state) => state.refreshCart);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
  } as z.infer<typeof checkoutSchema>);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push(`/${locale}/cart`);
    }
  }, [status, locale, router]);

  // Refresh cart on mount
  useEffect(() => {
    if (status === 'authenticated') {
      refreshCart();
    }
  }, [status]);

  const validateForm = () => {
    try {
      checkoutSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.issues.forEach((issue) => {
          if (issue.path[0]) {
            newErrors[issue.path[0] as string] = issue.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Create order via API
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: `ORD-${Date.now().toString(36).toUpperCase()}`,
          total: getTotal(),
          customer: formData,
          items: items.map((item) => ({
            id: item.productId,
            title: item.productTitle,
            description: item.productDescription,
            price: item.productPrice,
            category: item.productCategory,
            image: item.productImage,
            canva_link: item.canvaLink,
            quantity: item.quantity,
          })),
        }),
      });

      if (!orderRes.ok) {
        throw new Error('Failed to create order');
      }

      const orderData = await orderRes.json();

      // Clear cart from database
      const clearRes = await fetch('/api/cart?clear=true', { method: 'DELETE' });

      if (clearRes.ok) {
        // Force reload cart from server
        await refreshCart();
      }

      // Store order info for success page - use the same format as API response
      const orderInfo = {
        orderNumber: orderData.orderNumber,
        items: items.map((item) => ({
          id: item.productId,
          title: item.productTitle,
          description: item.productDescription,
          price: item.productPrice,
          category: item.productCategory,
          image: item.productImage,
          canva_link: item.canvaLink,
          quantity: item.quantity,
          rating: 5.0,
        })),
        total: getTotal(),
        customer: formData,
        locale: locale, // Store locale for language switching
      };

      sessionStorage.setItem('lastOrder', JSON.stringify(orderInfo));

      toast.success('Order placed successfully!', {
        description: `Order #${orderData.orderNumber}`,
        icon: <CheckCircle className="h-5 w-5" />,
        duration: 3000,
      });

      // Navigate to success page
      setTimeout(() => {
        router.push(`/${locale}/success?order=${orderData.orderNumber}`);
      }, 1500);
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Order failed', {
        description: 'Something went wrong. Please try again.',
        action: {
          label: 'Retry',
          onClick: () => handleSubmit(e as any),
        },
      });
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Show loading/redirecting state
  if (status === 'loading' || status === 'unauthenticated') {
    return (
      <>
        <Header locale={locale} />
        <main className="flex-1 flex items-center justify-center py-12">
          <div className="text-center">
            <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {locale === 'id' ? 'Memuat...' : 'Redirecting to sign in...'}
            </p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (items.length === 0) {
    router.push(`/${locale}/cart`);
    return null;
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
            {t('checkout.title')}
          </motion.h1>

          <div className="grid lg:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-2"
            >
              <Card>
                <CardContent className="p-6">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <h2 className="text-xl font-semibold mb-4">
                        {t('checkout.personalInfo')}
                      </h2>

                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="fullName">{t('checkout.fullName')}</Label>
                          <Input
                            id="fullName"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            className={errors.fullName ? 'border-destructive' : ''}
                          />
                          {errors.fullName && (
                            <p className="text-sm text-destructive mt-1">
                              {errors.fullName}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="email">{t('checkout.email')}</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className={errors.email ? 'border-destructive' : ''}
                          />
                          {errors.email && (
                            <p className="text-sm text-destructive mt-1">
                              {errors.email}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="phone">{t('checkout.phone')}</Label>
                          <Input
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className={errors.phone ? 'border-destructive' : ''}
                          />
                          {errors.phone && (
                            <p className="text-sm text-destructive mt-1">
                              {errors.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t">
                      <h2 className="text-xl font-semibold mb-4">
                        Payment Method
                      </h2>
                      <div className="flex items-center gap-3 p-4 border rounded-lg bg-muted/50">
                        <CreditCard className="h-6 w-6 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Demo Mode</p>
                          <p className="text-sm text-muted-foreground">
                            This is a simulated checkout for demonstration purposes
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push(`/${locale}/cart`)}
                      >
                        {t('checkout.backToCart')}
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1"
                      >
                        {isSubmitting ? t('common.loading') : t('checkout.placeOrder')}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="sticky top-24">
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold mb-4">
                    {t('checkout.orderSummary')}
                  </h2>
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          {item.productTitle} x {item.quantity}
                        </span>
                        <PriceWithCurrency prices={{ USD: item.productPrice / 15000, IDR: item.productPrice }} />
                      </div>
                    ))}
                  </div>
                  <div className="border-t mt-4 pt-4 flex justify-between font-semibold text-lg">
                    <span>{t('cart.total')}</span>
                    <PriceWithCurrency prices={{ USD: getTotal() / 15000, IDR: getTotal() }} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
