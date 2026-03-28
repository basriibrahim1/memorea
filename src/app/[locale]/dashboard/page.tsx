'use client';

import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { Package, ShoppingCart, Heart, Calendar, DollarSign, ArrowLeft, ExternalLink, Download, ChevronLeft, ChevronRight, Clock, Shield } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useSession } from 'next-auth/react';
import { PriceWithCurrency } from '@/components/ui/price';
import { getCategoryLabel } from '@/lib/category';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const ORDERS_PER_PAGE = 5;

interface Order {
  id: string;
  orderNumber: string;
  items: any[];
  total: number;
  status: string;
  createdAt: string;
}

export default function DashboardPage() {
  const t = useTranslations();
  const params = useParams();
  const router = useRouter();
  const locale = params.locale as string;
  const { data: session, status } = useSession();
  
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [userRole, setUserRole] = useState<string>('user');
  const [productMap, setProductMap] = useState<Record<string, any>>({});

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatRelativeDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return locale === 'id' ? 'Kemarin' : 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return formatDate(dateString);
  };

  const handleAccessTemplate = (link: string) => {
    if (link) {
      window.open(link, '_blank');
    }
  };

  // Fetch orders and product map
  useEffect(() => {
    const fetchData = async () => {
      if (status !== 'authenticated') return;

      setIsLoading(true);
      try {
        // Fetch user info to get role
        const userRes = await fetch('/api/user/me');
        if (userRes.ok) {
          const userData = await userRes.json();
          setUserRole(userData.role || 'user');
        }

        // Fetch orders with locale for currency conversion
        const ordersRes = await fetch(`/api/orders?locale=${locale}`);
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setOrders(ordersData);
          
          // Fetch products for locale-correct titles
          const productsRes = await fetch(`/api/products?locale=${locale}`);
          if (productsRes.ok) {
            const productsData = await productsRes.json();
            const map: Record<string, any> = {};
            productsData.forEach((p: any) => {
              map[p.id] = p;
            });
            setProductMap(map);
          }
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [status, locale]);

  // Refresh orders when window gains focus (after checkout)
  useEffect(() => {
    const handleFocus = async () => {
      if (status === 'authenticated') {
        const ordersRes = await fetch(`/api/orders?locale=${locale}`);
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setOrders(ordersData);
        }
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [status, locale]);

  // Pagination
  const totalPages = Math.ceil(orders.length / itemsPerPage);
  const start = (currentPage - 1) * itemsPerPage;
  const paginatedOrders = orders.slice(start, start + itemsPerPage);

  // Redirect if not logged in
  if (status === 'unauthenticated') {
    return (
      <>
        <Header locale={locale} />
        <main className="flex-1 flex items-center justify-center py-12">
          <div className="text-center">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {locale === 'id' ? 'Silakan login untuk melihat dashboard' : 'Please sign in to view your dashboard'}
            </p>
            <Button onClick={() => router.push(`/${locale}`)} className="mt-4">
              {locale === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
            </Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <Header locale={locale} />
        <main className="flex-1 container py-12">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-48" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-muted rounded" />
              ))}
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-muted rounded" />
              ))}
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);
  const totalOrders = orders.length;
  const totalTemplates = orders.reduce((sum, order) => sum + (order.items?.length || 0), 0);

  return (
    <>
      <Header locale={locale} />

      <main className="flex-1">
        <div className="container py-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-8"
          >
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push(`/${locale}`)}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-3xl font-bold">
                    {locale === 'id' ? 'Dashboard Saya' : 'My Dashboard'}
                  </h1>
                  {userRole === 'admin' && (
                    <Badge variant="default" className="bg-gradient-to-r from-amber-500 to-orange-500">
                      <Shield className="h-3 w-3 mr-1" />
                      Admin
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground">
                  {locale === 'id' ? `Selamat datang, ${session?.user?.name}!` : `Welcome back, ${session?.user?.name}!`}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/${locale}`)}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              {locale === 'id' ? 'Belanja' : 'Browse More'}
            </Button>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="py-4">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {locale === 'id' ? 'Total Pesanan' : 'Total Orders'}
                  </CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalOrders}</div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="py-4">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {locale === 'id' ? 'Total Belanja' : 'Total Spent'}
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <PriceWithCurrency prices={{ USD: totalSpent / 15000, IDR: totalSpent }} variant="large" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="py-4">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {locale === 'id' ? 'Template' : 'Templates'}
                  </CardTitle>
                  <Download className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalTemplates}</div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Orders List */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">
                {locale === 'id' ? 'Riwayat Pembelian' : 'Purchase History'}
              </h2>
              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 mr-4">
                    <span className="text-xs text-muted-foreground">Show:</span>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="h-7 text-xs border rounded-md px-2 bg-background"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                    </select>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="h-8 w-8"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-medium px-2">
                    {currentPage} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="h-8 w-8"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {orders.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {locale === 'id' ? 'Belum ada pesanan' : 'No orders yet'}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {locale === 'id' 
                      ? 'Mulai belanja untuk melihat riwayat pembelian' 
                      : 'Start shopping to see your purchase history'}
                  </p>
                  <Button onClick={() => router.push(`/${locale}`)}>
                    {locale === 'id' ? 'Mulai Belanja' : 'Browse Templates'}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {paginatedOrders.map((order, orderIndex) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: orderIndex * 0.05 }}
                  >
                    <Card className="overflow-hidden">
                      <CardHeader className="py-2.5 bg-gradient-to-r from-muted/50 to-transparent">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge variant="default" className="bg-green-500 text-xs h-5">
                              {order.status}
                            </Badge>
                            <span className="text-xs font-medium">
                              #{order.orderNumber.slice(-8)}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatRelativeDate(order.createdAt)}
                            </span>
                            <PriceWithCurrency prices={{ USD: order.total / 15000, IDR: order.total }} />
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="py-2.5">
                        <div className="space-y-1.5">
                          {order.items?.map((item: any) => {
                            // Get locale-correct product title from productMap
                            const product = productMap[item.productId];
                            const displayName = product?.title || item.productTitle || item.title;
                            
                            return (
                            <div
                              key={item.id}
                              className="flex items-center gap-2 p-2 rounded-md hover:bg-muted/50 transition-colors"
                            >
                              <div className="h-8 w-8 bg-gradient-to-br from-violet-100 to-purple-100 rounded flex items-center justify-center flex-shrink-0">
                                <span className="text-sm">📐</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium truncate">{displayName}</p>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-xs gap-1"
                                onClick={() => handleAccessTemplate(item.canvaLink)}
                              >
                                <ExternalLink className="h-3 w-3" />
                                {locale === 'id' ? 'Akses' : 'Access'}
                              </Button>
                            </div>
                          );
                          })}
                        </div>
                      </CardContent>
                      <CardFooter className="py-2 border-t bg-muted/20 gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex-1 h-7 text-xs"
                          onClick={() => router.push(`/${locale}/success?order=${order.orderNumber}`)}
                        >
                          {locale === 'id' ? 'Detail' : 'Details'}
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          className="flex-1 h-7 text-xs bg-gradient-to-r from-violet-600 to-purple-600"
                          onClick={() => handleAccessTemplate(order.items?.[0]?.canvaLink)}
                        >
                          <Download className="h-3 w-3 mr-1" />
                          {locale === 'id' ? 'Akses Semua' : 'Access All'}
                        </Button>
                      </CardFooter>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-xl font-bold mb-4">
              {locale === 'id' ? 'Aksi Cepat' : 'Quick Actions'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Button
                variant="outline"
                className="h-20 flex flex-col gap-1.5"
                onClick={() => router.push(`/${locale}`)}
              >
                <ShoppingCart className="h-5 w-5" />
                <span className="text-xs">{locale === 'id' ? 'Belanja' : 'Browse'}</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex flex-col gap-1.5"
                onClick={() => router.push(`/${locale}/wishlist`)}
              >
                <Heart className="h-5 w-5" />
                <span className="text-xs">{locale === 'id' ? 'Favorit' : 'Wishlist'}</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex flex-col gap-1.5"
                onClick={() => router.push(`/${locale}/cart`)}
              >
                <Package className="h-5 w-5" />
                <span className="text-xs">{locale === 'id' ? 'Keranjang' : 'Cart'}</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex flex-col gap-1.5"
                onClick={() => window.open('https://canva.com', '_blank')}
              >
                <ExternalLink className="h-5 w-5" />
                <span className="text-xs">Canva</span>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
