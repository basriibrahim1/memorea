'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProductService, Product } from '@/services/productService';

interface UseSearchOptions {
  debounceMs?: number;
  minQueryLength?: number;
  limit?: number;
}

/**
 * Hook for product search with debounce
 */
export function useSearch(locale: string, options: UseSearchOptions = {}) {
  const {
    debounceMs = 300,
    minQueryLength = 2,
    limit = 10,
  } = options;

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length < minQueryLength) {
        setResults([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await ProductService.searchProducts(query, locale as 'en' | 'id');
        setResults(data.slice(0, limit));
      } catch (err) {
        setError('Failed to search products');
        console.error('Search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, locale, debounceMs, minQueryLength, limit]);

  const setSearchQuery = useCallback((value: string) => {
    setQuery(value);
  }, []);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
  }, []);

  return {
    query,
    results,
    isLoading,
    error,
    setSearchQuery,
    clearSearch,
  };
}
