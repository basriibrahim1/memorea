'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';

interface CartState {
  items: CartItem[];
  isLoading: boolean;
  setItems: (items: CartItem[]) => void;
  addItem: (product: Product) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getTotal: () => number;
  getItemCount: () => number;
  refreshCart: () => Promise<void>;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,

      setItems: (items) => set({ items }),

      addItem: async (product) => {
        try {
          // Always store price in IDR
          const priceIdr = product.prices?.find((p: any) => p.currency === 'IDR')?.amount || product.price;
          
          const res = await fetch('/api/cart', {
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
              quantity: 1,
            }),
          });

          if (res.ok) {
            await get().refreshCart();
          }
        } catch (error) {
          console.error('Error adding to cart:', error);
        }
      },

      removeItem: async (itemId) => {
        try {
          const res = await fetch(`/api/cart?itemId=${itemId}`, {
            method: 'DELETE',
          });

          if (res.ok) {
            await get().refreshCart();
          }
        } catch (error) {
          console.error('Error removing from cart:', error);
        }
      },

      updateQuantity: async (itemId, quantity) => {
        try {
          const res = await fetch('/api/cart', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId, quantity }),
          });

          if (res.ok) {
            await get().refreshCart();
          }
        } catch (error) {
          console.error('Error updating quantity:', error);
        }
      },

      clearCart: async () => {
        try {
          const res = await fetch('/api/cart?clear=true', {
            method: 'DELETE',
          });

          if (res.ok) {
            set({ items: [] });
          }
        } catch (error) {
          console.error('Error clearing cart:', error);
        }
      },

      getTotal: () => {
        return get().items.reduce((total, item) => total + item.productPrice * item.quantity, 0);
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },

      refreshCart: async () => {
        try {
          set({ isLoading: true });
          // Get current locale from URL
          const locale = window.location.pathname.split('/')[1] || 'id';
          const res = await fetch(`/api/cart?locale=${locale}`);

          if (res.ok) {
            const items = await res.json();
            set({ items, isLoading: false });
          } else {
            set({ items: [], isLoading: false });
          }
        } catch (error) {
          console.error('Error refreshing cart:', error);
          set({ items: [], isLoading: false });
        }
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
