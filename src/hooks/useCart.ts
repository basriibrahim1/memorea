'use client';

import { useCartStore } from '@/stores/cartStore';

/**
 * Hook for managing cart operations
 */
export function useCart() {
  const items = useCartStore((state) => state.items);
  const isLoading = useCartStore((state) => state.isLoading);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const getTotal = useCartStore((state) => state.getTotal);
  const getItemCount = useCartStore((state) => state.getItemCount);
  const refreshCart = useCartStore((state) => state.refreshCart);

  const getItemById = (productId: string) => {
    return items.find((item) => item.productId === productId);
  };

  const isInCart = (productId: string) => {
    return items.some((item) => item.productId === productId);
  };

  return {
    items,
    isLoading,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getTotal,
    getItemCount,
    refreshCart,
    getItemById,
    isInCart,
  };
}
