'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

/**
 * Hook for authentication with common auth operations
 */
export function useAuth() {
  const { data: session, status, update } = useSession();
  const router = useRouter();

  const isAuthenticated = !!session?.user;
  const isLoading = status === 'loading';
  const user = session?.user;

  const requireAuth = useCallback(
    (callback: () => void) => {
      if (isLoading) return;
      if (!isAuthenticated) {
        router.push('/');
        return;
      }
      callback();
    },
    [isAuthenticated, isLoading, router]
  );

  const isAdmin = user?.role === 'admin';

  const requireAdmin = useCallback(
    (callback: () => void) => {
      if (isLoading) return;
      if (!isAdmin) {
        router.push('/');
        return;
      }
      callback();
    },
    [isAdmin, isLoading, router]
  );

  return {
    session,
    user,
    status,
    isAuthenticated,
    isLoading,
    isAdmin,
    update,
    requireAuth,
    requireAdmin,
  };
}
