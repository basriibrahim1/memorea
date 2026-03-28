export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  prices?: {
    IDR: number;
    USD: number;
  };
  price: number; // Auto-converted based on locale
  rating: number;
  category: string;
  image: string | null;
  canvaLink: string | null;
}

const API_BASE = '/api/products';

export class ProductService {
  static async getProducts(locale: string): Promise<Product[]> {
    try {
      const res = await fetch(`${API_BASE}?locale=${locale}`);
      if (!res.ok) return [];
      return await res.json();
    } catch (error) {
      console.error('Error fetching products:', error);
      return [];
    }
  }

  static async getProductBySlug(slug: string, locale: string): Promise<Product | undefined> {
    try {
      const res = await fetch(`${API_BASE}/${slug}?locale=${locale}`);
      if (!res.ok) return undefined;
      return await res.json();
    } catch (error) {
      console.error('Error fetching product:', error);
      return undefined;
    }
  }

  static async searchProducts(query: string, locale: string): Promise<Product[]> {
    try {
      const res = await fetch(`${API_BASE}?locale=${locale}&search=${encodeURIComponent(query)}`);
      if (!res.ok) return [];
      return await res.json();
    } catch (error) {
      console.error('Error searching products:', error);
      return [];
    }
  }

  static async filterByCategory(category: string, locale: string): Promise<Product[]> {
    try {
      const res = await fetch(`${API_BASE}?locale=${locale}&category=${category}`);
      if (!res.ok) return [];
      return await res.json();
    } catch (error) {
      console.error('Error filtering products:', error);
      return [];
    }
  }

  static async getCategories(locale?: string): Promise<{ slug: string; name: string; icon?: string }[]> {
    try {
      const url = locale ? `${API_BASE}/categories?locale=${locale}` : `${API_BASE}/categories`;
      const res = await fetch(url);
      if (!res.ok) return [];
      return await res.json();
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }

  static async getRelatedProducts(productId: string, locale: string, limit: number = 4): Promise<Product[]> {
    try {
      const res = await fetch(`${API_BASE}/related?productId=${productId}&locale=${locale}&limit=${limit}`);
      if (!res.ok) return [];
      return await res.json();
    } catch (error) {
      console.error('Error fetching related products:', error);
      return [];
    }
  }
}
