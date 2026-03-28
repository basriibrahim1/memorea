'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Order } from '@/types';

interface OrderState {
  orders: Order[];
  isLoading: boolean;
  currentOrder: Order | null;
  setOrders: (orders: Order[]) => void;
  setCurrentOrder: (order: Order | null) => void;
  addOrder: (order: Order) => void;
  refreshOrders: () => Promise<void>;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      isLoading: false,
      currentOrder: null,

      setOrders: (orders) => set({ orders }),

      setCurrentOrder: (order) => set({ currentOrder: order }),

      addOrder: (order) => {
        set({
          orders: [order, ...get().orders],
          currentOrder: order,
        });
      },

      refreshOrders: async () => {
        try {
          set({ isLoading: true });
          const res = await fetch('/api/orders');

          if (res.ok) {
            const orders = await res.json();
            set({ orders, isLoading: false });
          } else {
            set({ orders: [], isLoading: false });
          }
        } catch (error) {
          console.error('Error refreshing orders:', error);
          set({ orders: [], isLoading: false });
        }
      },
    }),
    {
      name: 'order-storage',
      partialize: (state) => ({ orders: state.orders, currentOrder: state.currentOrder }),
    }
  )
);
