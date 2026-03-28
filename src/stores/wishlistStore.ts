'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WishlistItem, Product } from '@/types';

interface WishlistState {
  items: WishlistItem[];
  isLoading: boolean;
  setItems: (items: WishlistItem[]) => void;
  addItem: (product: Product) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  toggleItem: (product: Product) => void;
  refreshWishlist: () => Promise<void>;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,

      setItems: (items) => set({ items }),

      addItem: async (product) => {
        try {
          // Always store price in IDR
          const priceIdr = product.prices?.find((p: any) => p.currency === 'IDR')?.amount || product.price;
          
          const res = await fetch('/api/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              productId: product.id,
              productTitle: product.title,
              productDescription: product.description,
              productPrice: priceIdr, // Always store in IDR
              productCategory: product.category,
              productImage: product.image,
              canvaLink: product.canvaLink,
            }),
          });

          if (res.ok) {
            await get().refreshWishlist();
          }
        } catch (error) {
          console.error('Error adding to wishlist:', error);
        }
      },

      removeItem: async (productId) => {
        try {
          const res = await fetch(`/api/wishlist?productId=${productId}`, {
            method: 'DELETE',
          });

          if (res.ok) {
            await get().refreshWishlist();
          }
        } catch (error) {
          console.error('Error removing from wishlist:', error);
        }
      },

      toggleItem: async (product) => {
        const items = get().items;
        const exists = items.some((item) => item.productId === product.id);

        if (exists) {
          // Remove from API
          try {
            await fetch(`/api/wishlist?productId=${product.id}`, { method: 'DELETE' });
          } catch (error) {
            console.error('Error removing from wishlist:', error);
          }
          
          set({
            items: items.filter((item) => item.productId !== product.id),
          });
        } else {
          // Always store price in IDR
          const priceIdr = product.prices?.find((p: any) => p.currency === 'IDR')?.amount || product.price;
          
          // Add to API
          try {
            const res = await fetch('/api/wishlist', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                productId: product.id,
                productTitle: product.title,
                productDescription: product.description,
                productPrice: priceIdr,
                productCategory: product.category,
                productImage: product.image,
                canvaLink: product.canvaLink,
              }),
            });
            
            if (!res.ok) {
              const data = await res.json();
              if (data.exists) {
                // Already in wishlist, just update local state
                set({
                  items: [
                    ...items,
                    {
                      id: `wishlist_${Date.now()}`,
                      productId: product.id,
                      productTitle: product.title,
                      productDescription: product.description,
                      productPrice: priceIdr,
                      productCategory: product.category,
                      productImage: product.image ?? undefined,
                      canvaLink: product.canvaLink ?? undefined,
                    },
                  ],
                });
                return;
              }
            }
          } catch (error) {
            console.error('Error adding to wishlist:', error);
          }
          
          set({
            items: [
              ...items,
              {
                id: `wishlist_${Date.now()}`,
                productId: product.id,
                productTitle: product.title,
                productDescription: product.description,
                productPrice: priceIdr, // Always store in IDR
                productCategory: product.category,
                productImage: product.image ?? undefined,
                canvaLink: product.canvaLink ?? undefined,
              },
            ],
          });
        }
      },

      refreshWishlist: async () => {
        try {
          set({ isLoading: true });
          // Get current locale from URL
          const locale = window.location.pathname.split('/')[1] || 'id';
          const res = await fetch(`/api/wishlist?locale=${locale}`);

          if (res.ok) {
            const items = await res.json();
            set({ items, isLoading: false });
          } else {
            set({ items: [], isLoading: false });
          }
        } catch (error) {
          console.error('Error refreshing wishlist:', error);
          set({ items: [], isLoading: false });
        }
      },
    }),
    {
      name: 'wishlist-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
