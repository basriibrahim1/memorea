'use client';

import { useWishlistStore } from '@/stores/wishlistStore';

/**
 * Hook for managing wishlist operations
 */
export function useWishlist() {
  const items = useWishlistStore((state) => state.items);
  const isLoading = useWishlistStore((state) => state.isLoading);
  const addItem = useWishlistStore((state) => state.addItem);
  const removeItem = useWishlistStore((state) => state.removeItem);
  const toggleItem = useWishlistStore((state) => state.toggleItem);
  const refreshWishlist = useWishlistStore((state) => state.refreshWishlist);

  const getItemById = (productId: string) => {
    return items.find((item) => item.productId === productId);
  };

  const isInWishlist = (productId: string) => {
    return items.some((item) => item.productId === productId);
  };

  const itemCount = items.length;

  return {
    items,
    isLoading,
    addItem,
    removeItem,
    toggleItem,
    refreshWishlist,
    getItemById,
    isInWishlist,
    itemCount,
  };
}
