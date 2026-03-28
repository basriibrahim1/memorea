/**
 * API configuration
 */
export const apiConfig = {
  baseUrl: '/api',
  timeout: 30000,
  retries: 3,
} as const;

/**
 * API endpoints
 */
export const apiEndpoints = {
  // Products
  products: '/api/products',
  productBySlug: (slug: string) => `/api/products/${slug}`,
  productCategories: '/api/products/categories',
  productRelated: (productId: string) => `/api/products/related?productId=${productId}`,

  // Cart
  cart: '/api/cart',
  cartClear: '/api/cart?clear=true',

  // Wishlist
  wishlist: '/api/wishlist',

  // Orders
  orders: '/api/orders',
  orderById: (id: string) => `/api/orders/${id}`,

  // Auth
  auth: '/api/auth',
  userMe: '/api/user/me',

  // Chat
  chat: '/api/chat',
} as const;

/**
 * API response types
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
