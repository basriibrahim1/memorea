import { z } from 'zod';

/**
 * Login schema
 */
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

/**
 * Register schema
 */
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

/**
 * Checkout schema
 */
export const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
});

/**
 * Contact form schema
 */
export const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

/**
 * Chat message schema
 */
export const chatMessageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty'),
});

/**
 * Product schema (for admin)
 */
export const productSchema = z.object({
  slug: z.string().min(3, 'Slug must be at least 3 characters'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().positive('Price must be positive'),
  category: z.string().min(1, 'Category is required'),
  canvaLink: z.string().url('Invalid URL').optional().or(z.literal('')),
  image: z.string().url('Invalid image URL').optional().or(z.literal('')),
});

/**
 * Category schema (for admin)
 */
export const categorySchema = z.object({
  slug: z.string().min(3, 'Slug must be at least 3 characters'),
  name: z.string().min(2, 'Name is required'),
  nameEn: z.string().min(2, 'English name is required'),
  nameId: z.string().min(2, 'Indonesian name is required'),
  description: z.string().optional(),
  icon: z.string().optional(),
  sortOrder: z.number().int().nonnegative().default(0),
});

// Export types
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
