/**
 * Product types
 */
export interface Product {
  id: string;
  slug: string;
  lang?: string;
  title: string;
  description: string;
  price: number;
  prices?: Array<{
    currency: string;
    amount: number;
  }>;
  rating: number;
  category: string;
  categorySlug?: string;
  categoryId?: string;
  image: string | null;
  canvaLink: string | null;
}

export interface ProductInput {
  slug: string;
  title: string;
  description: string;
  price: number;
  category: string;
  canvaLink?: string;
  rating?: number;
  image?: string;
}

/**
 * Cart types
 */
export interface CartItem {
  id: string;
  productId: string;
  productTitle: string;
  productDescription?: string;
  productPrice: number;
  productCategory?: string;
  productImage?: string;
  canvaLink?: string;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}

/**
 * Wishlist types
 */
export interface WishlistItem {
  id: string;
  productId: string;
  productTitle: string;
  productDescription?: string;
  productPrice: number;
  productCategory?: string;
  productImage?: string;
  canvaLink?: string;
}

/**
 * Order types
 */
export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  total: number;
  status: OrderStatus;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  createdAt: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productTitle: string;
  productDescription?: string;
  productPrice: number;
  productCategory?: string;
  productImage?: string;
  canvaLink?: string;
  quantity: number;
}

export type OrderStatus = 'pending' | 'completed' | 'cancelled' | 'refunded';

/**
 * User types
 */
export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
}

export type UserRole = 'user' | 'admin';

export interface Session {
  user: User & {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  };
  expires: string;
}

/**
 * Chat types
 */
export interface ChatConversation {
  id: string;
  userId: string;
  adminId?: string;
  status: ChatStatus;
  subject?: string;
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
  messages?: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: 'user' | 'admin';
  message: string;
  replyTo?: string;
  isRead: boolean;
  createdAt: string;
}

export type ChatStatus = 'open' | 'closed';

/**
 * Category types
 */
export type CategoryKey = 'all' | 'social' | 'document' | 'presentation' | 'marketing' | 'resume';

export interface Category {
  id: CategoryKey;
  label: {
    en: string;
    id: string;
  };
  icon: string;
}

/**
 * Locale types
 */
export type Locale = 'en' | 'id';

export interface LocaleConfig {
  code: Locale;
  name: string;
}

/**
 * API types
 */
export interface ApiError {
  code: string;
  message: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
}

/**
 * UI types
 */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export interface BadgeProps {
  variant?: 'default' | 'secondary' | 'outline' | 'destructive';
  children: React.ReactNode;
  className?: string;
}
