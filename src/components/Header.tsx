'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ShoppingCart, Heart, Search, Menu, X, Moon, Sun, Globe, User, LogOut, ChevronDown, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCartStore } from '@/stores/cartStore';
import { useWishlistStore } from '@/stores/wishlistStore';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from 'next-themes';
import { LOCALES, Locale } from '@/i18n/config';
import { useParams, useRouter } from 'next/navigation';
import { ProductService, Product } from '@/services/productService';
import { useSession, signOut } from 'next-auth/react';
import { LoginModal } from './LoginModal';
import { toast } from 'sonner';

interface HeaderProps {
  locale: string;
  onSearch?: (query: string) => void;
}

export function Header({ locale, onSearch }: HeaderProps) {
  const t = useTranslations();
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const cartItemCount = useCartStore((state) => state.getItemCount());
  const wishlistItemCount = useWishlistStore((state) => state.items.length);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { theme, setTheme } = useTheme();
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Refresh cart and wishlist when session changes
  const refreshCart = useCartStore((state) => state.refreshCart);
  const refreshWishlist = useWishlistStore((state) => state.refreshWishlist);

  useEffect(() => {
    if (session?.user) {
      refreshCart();
      refreshWishlist();
    }
  }, [session?.user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    onSearch?.(value);

    if (value.trim().length > 0) {
      const results = await ProductService.searchProducts(value, locale as 'en' | 'id');
      setSearchResults(results.slice(0, 5));
      setShowSearchResults(true);
    } else {
      setSearchResults([]);
      setShowSearchResults(false);
    }
  };

  const handleSelectProduct = (slug: string) => {
    router.push(`/${locale}/products/${slug}`);
    setShowSearchResults(false);
    setSearchQuery('');
  };

  const switchLocale = (newLocale: Locale) => {
    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;
    const newPath = currentPath.replace(`/${locale}`, `/${newLocale}`);
    router.push(`${newPath}${currentSearch}`);
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleAuthClick = () => {
    if (session?.user) {
      signOut({ callbackUrl: `/${locale}` });
    } else {
      setShowLoginModal(true);
    }
    setShowUserMenu(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-6 flex-1">
            <Link href={`/${locale}`} className="flex items-center space-x-2 group">
              <div className="relative">
                <span className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent group-hover:from-violet-500 group-hover:via-purple-500 group-hover:to-pink-500 transition-all duration-300">
                  Memorea
                </span>
                <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-violet-600 to-pink-600 group-hover:w-full transition-all duration-300" />
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-6">
              <Link href={`/${locale}`} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors relative group">
                {t('home.title')}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
              </Link>
            </nav>
          </div>

          <div className="hidden md:flex flex-1 max-w-xl mx-8 relative" ref={searchRef}>
            <div className="relative w-full group">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                type="search"
                placeholder={t('home.searchPlaceholder')}
                className="pl-11 pr-4 h-11 rounded-full border-2 border-border/50 focus:border-primary/50 bg-muted/30 focus:bg-background transition-all duration-300 focus:ring-0 shadow-sm"
                value={searchQuery}
                onChange={handleSearch}
                onFocus={() => searchQuery && setShowSearchResults(true)}
              />

              <AnimatePresence>
                {showSearchResults && searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-3 bg-popover border rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-2">
                      {searchResults.map((product, index) => (
                        <motion.button
                          key={product.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => handleSelectProduct(product.slug)}
                          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-accent/50 transition-colors text-left group"
                        >
                          <div className="w-12 h-12 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                            <span className="text-xl">📐</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{product.title}</p>
                            <p className="text-xs text-muted-foreground truncate">{product.description}</p>
                          </div>
                          <div className="text-sm font-semibold text-primary whitespace-nowrap">
                            {locale === 'id' 
                              ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)
                              : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(product.price)
                            }
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end">
            {/* Desktop Only: Locale Switcher */}
            <div className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-muted/50 border">
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  onClick={() => switchLocale(loc.code)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
                    locale === loc.code
                      ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/50 dark:hover:bg-white/10'
                  }`}
                >
                  {loc.code.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Desktop Only: Theme Toggle */}
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="hidden lg:flex h-10 w-10 rounded-full transition-all hover:rotate-12 hover:bg-muted/50"
              >
                <AnimatePresence mode="wait">
                  {theme === 'dark' ? (
                    <motion.div
                      key="sun"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Sun className="h-4 w-4" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="moon"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Moon className="h-4 w-4" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            )}

            {/* Desktop & Tablet: Wishlist */}
            <Link href={`/${locale}/wishlist`}>
              <Button variant="ghost" size="icon" className="hidden md:flex h-10 w-10 rounded-full transition-all hover:scale-110 hover:bg-muted/50 relative">
                <Heart className="h-4 w-4" />
                {wishlistItemCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-gradient-to-r from-pink-600 to-rose-600 text-[10px] text-white flex items-center justify-center font-bold shadow-lg"
                  >
                    {wishlistItemCount}
                  </motion.span>
                )}
              </Button>
            </Link>

            {/* Desktop & Tablet: Cart */}
            <Link href={`/${locale}/cart`}>
              <Button variant="ghost" size="icon" className="hidden md:flex h-10 w-10 rounded-full transition-all hover:scale-110 hover:bg-muted/50 relative">
                <ShoppingCart className="h-4 w-4" />
                {cartItemCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 text-[10px] text-white flex items-center justify-center font-bold shadow-lg"
                  >
                    {cartItemCount}
                  </motion.span>
                )}
              </Button>
            </Link>

            {/* Desktop Only: User Menu / Sign In */}
            <div className="relative hidden lg:block">
              {session?.user ? (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="items-center gap-2 h-10 px-3 rounded-full transition-all hover:bg-muted/50"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
                      {session.user.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm font-medium max-w-[100px] truncate">{session.user.name}</span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                  </Button>

                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 top-full mt-2 w-56 bg-popover border rounded-2xl shadow-2xl overflow-hidden z-50"
                      >
                        <div className="p-3 border-b bg-gradient-to-r from-violet-600/10 to-purple-600/10">
                          <p className="font-medium text-sm truncate">{session.user.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{session.user.email}</p>
                        </div>
                        <div className="p-2">
                          <button
                            onClick={() => {
                              router.push(`/${locale}/dashboard`);
                              setShowUserMenu(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors"
                          >
                            <Package className="h-4 w-4" />
                            Dashboard
                          </button>
                        </div>
                        <button
                          onClick={handleAuthClick}
                          className="w-full flex items-center gap-2 px-4 py-3 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <Button
                  onClick={() => setShowLoginModal(true)}
                  className="items-center gap-2 h-10 px-5 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg hover:scale-105"
                >
                  <User className="h-4 w-4" />
                  <span className="text-sm font-medium">Sign In</span>
                </Button>
              )}
            </div>

            {/* Mobile & Tablet: Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="flex md:hidden h-10 w-10 rounded-full"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden border-t bg-background"
            >
              <div className="container py-4 space-y-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder={t('home.searchPlaceholder')}
                    className="pl-10 rounded-full"
                    value={searchQuery}
                    onChange={handleSearch}
                  />
                </div>

                {/* Navigation Links */}
                <nav className="flex flex-col space-y-2 pt-2 border-t">
                  <Link
                    href={`/${locale}`}
                    className="text-sm font-medium hover:text-primary transition-colors py-2 flex items-center gap-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span className="text-lg">🏠</span>
                    {t('home.title')}
                  </Link>
                  <Link
                    href={`/${locale}/cart`}
                    className="text-sm font-medium hover:text-primary transition-colors py-2 flex items-center gap-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {t('common.cart')}
                    {cartItemCount > 0 && (
                      <span className="ml-auto px-2 py-0.5 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 text-white text-xs font-bold">
                        {cartItemCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    href={`/${locale}/wishlist`}
                    className="text-sm font-medium hover:text-primary transition-colors py-2 flex items-center gap-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Heart className="h-4 w-4" />
                    {t('common.wishlist')}
                    {wishlistItemCount > 0 && (
                      <span className="ml-auto px-2 py-0.5 rounded-full bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-bold">
                        {wishlistItemCount}
                      </span>
                    )}
                  </Link>
                  {session?.user && (
                    <Link
                      href={`/${locale}/dashboard`}
                      className="text-sm font-medium hover:text-primary transition-colors py-2 flex items-center gap-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Package className="h-4 w-4" />
                      Dashboard
                    </Link>
                  )}
                </nav>

                {/* Account Section */}
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Account:</span>
                  </div>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      if (session?.user) {
                        handleAuthClick();
                      } else {
                        setShowLoginModal(true);
                      }
                      setMobileMenuOpen(false);
                    }}
                    className="bg-gradient-to-r from-violet-600 to-purple-600"
                  >
                    {session?.user?.name || 'Sign In'}
                  </Button>
                </div>

                {/* Language Section */}
                <div className="flex items-center gap-2 pt-2 border-t">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Language:</span>
                  <div className="flex gap-1 ml-auto">
                    {LOCALES.map((loc) => (
                      <button
                        key={loc.code}
                        onClick={() => {
                          switchLocale(loc.code);
                          setMobileMenuOpen(false);
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                          locale === loc.code
                            ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {loc.code.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme Section */}
                <div className="flex items-center gap-2 pt-2 border-t">
                  {mounted && (theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />)}
                  <span className="text-sm text-muted-foreground">Theme:</span>
                  <Button
                    variant={theme === 'dark' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      toggleTheme();
                    }}
                    className="ml-auto rounded-full"
                  >
                    {mounted && (theme === 'dark' ? 'Dark' : 'Light')}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <LoginModal open={showLoginModal} onOpenChange={setShowLoginModal} />
    </>
  );
}
