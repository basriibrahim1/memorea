# Zod Validation & Drizzle Studio Guide

## ✅ Implementation Complete (March 28, 2026)

---

## 📦 Zod Validation

### Overview

Zod is a TypeScript-first schema validation library used for form validation and data type safety.

### Installation

```bash
npm install zod --legacy-peer-deps
```

---

## 📝 Available Schemas

Located in `src/lib/validations.ts`:

### 1. **Login Schema**
```typescript
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
```

### 2. **Register Schema**
```typescript
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
```

### 3. **Checkout Schema**
```typescript
export const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
});
```

### 4. **Contact Schema**
```typescript
export const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});
```

### 5. **Chat Message Schema**
```typescript
export const chatMessageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty'),
});
```

### 6. **Product Schema (Admin)**
```typescript
export const productSchema = z.object({
  slug: z.string().min(3, 'Slug must be at least 3 characters'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().positive('Price must be positive'),
  category: z.string().min(1, 'Category is required'),
  canvaLink: z.string().url('Invalid URL').optional().or(z.literal('')),
  image: z.string().url('Invalid image URL').optional().or(z.literal('')),
});
```

### 7. **Category Schema (Admin)**
```typescript
export const categorySchema = z.object({
  slug: z.string().min(3, 'Slug must be at least 3 characters'),
  name: z.string().min(2, 'Name is required'),
  nameEn: z.string().min(2, 'English name is required'),
  nameId: z.string().min(2, 'Indonesian name is required'),
  description: z.string().optional(),
  icon: z.string().optional(),
  sortOrder: z.number().int().nonnegative().default(0),
});
```

---

## 🔧 Usage Examples

### Form Validation Example (Checkout)

```typescript
import { checkoutSchema } from '@/lib/validations';
import { z } from 'zod';

// Type-safe form data
const [formData, setFormData] = useState({
  fullName: '',
  email: '',
  phone: '',
} as z.infer<typeof checkoutSchema>);

// Validate form
const validateForm = () => {
  try {
    checkoutSchema.parse(formData);
    setErrors({});
    return true;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const newErrors: Record<string, string> = {};
      error.issues.forEach((issue) => {
        if (issue.path[0]) {
          newErrors[issue.path[0] as string] = issue.message;
        }
      });
      setErrors(newErrors);
    }
    return false;
  }
};
```

### API Route Validation

```typescript
import { productSchema } from '@/lib/validations';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request body
    const validatedData = productSchema.parse(body);
    
    // Use validatedData (fully typed!)
    await db.insert(products).values(validatedData);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### Type Inference

```typescript
// Automatically infer TypeScript types from schema
type LoginInput = z.infer<typeof loginSchema>;
// { email: string; password: string; }

type ProductInput = z.infer<typeof productSchema>;
// { slug: string; title: string; description: string; price: number; ... }
```

---

## 🎯 Zod Common Validations

### String Validations
```typescript
z.string().min(5)           // Minimum length
z.string().max(100)         // Maximum length
z.string().email()          // Email format
z.string().url()            // URL format
z.string().regex(/^[A-Z]/)  // Regex pattern
z.string().includes('test') // Must include substring
```

### Number Validations
```typescript
z.number().positive()       // > 0
z.number().negative()       // < 0
z.number().int()            // Integer only
z.number().min(0)           // >= 0
z.number().max(100)         // <= 100
z.number().multipleOf(5)    // Must be multiple of 5
```

### Optional & Nullable
```typescript
z.string().optional()       // string | undefined
z.string().nullable()       // string | null
z.string().optional().default('') // string with default
```

### Custom Error Messages
```typescript
z.string().min(5, {
  message: 'Must be at least 5 characters',
})

z.number().positive({
  message: 'Price must be positive',
})
```

---

## 🌐 Drizzle Studio

### What is Drizzle Studio?

Drizzle Studio is a web-based database GUI for managing your SQLite/PostgreSQL database.

### Opening Drizzle Studio

```bash
npm run db:studio
```

**Default URL:** http://localhost:3005

### Features

#### 1. **View Tables**
- Browse all tables: users, products, categories, orders, etc.
- View table structure and relationships
- See foreign key connections

#### 2. **Browse Data**
- View all records in each table
- Filter and search data
- Sort by any column

#### 3. **Edit Data**
- Add new records directly
- Edit existing records
- Delete records
- Bulk operations

#### 4. **Run SQL Queries**
```sql
-- Example: Find all products in a category
SELECT * FROM products 
WHERE category_id = 'cat_social'
ORDER BY created_at DESC;

-- Example: Get user orders
SELECT o.*, u.name, u.email
FROM orders o
JOIN users u ON o.user_id = u.id
WHERE u.email = 'admin@memorea.com';
```

#### 5. **Schema Visualization**
- View table relationships
- See foreign key constraints
- Understand database structure

---

## 📊 New Schema Overview

After running migration, you'll see these tables in Drizzle Studio:

### Core Tables
- `users` - User accounts with NextAuth fields
- `sessions` - User sessions
- `accounts` - OAuth provider accounts
- `verification_tokens` - Email verification tokens

### E-commerce
- `categories` - Product categories (NEW!)
- `products` - Products with category FK
- `cart_items` - Shopping cart
- `wishlist_items` - Wishlist
- `orders` - Customer orders
- `order_items` - Order line items

### Support
- `chat_conversations` - Support tickets
- `chat_messages` - Chat messages

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install zod --legacy-peer-deps
```

### 2. Generate Migration
```bash
npm run db:generate
```

### 3. Run Migration
```bash
npm run db:migrate
```

### 4. Open Drizzle Studio
```bash
npm run db:studio
# Open http://localhost:3005
```

### 5. Test Validation
1. Go to checkout page: http://localhost:3000/id/checkout
2. Try submitting with empty fields
3. See Zod validation errors in action!

---

## 📚 Best Practices

### 1. **Always Validate API Inputs**
```typescript
// ✅ Good
const data = productSchema.parse(await req.json());

// ❌ Bad - No validation
const data = await req.json();
```

### 2. **Use Type Inference**
```typescript
// ✅ Good - Type inferred from schema
type UserInput = z.infer<typeof userSchema>;

// ❌ Bad - Manual type definition
interface UserInput {
  email: string;
  password: string;
}
```

### 3. **Provide Helpful Error Messages**
```typescript
// ✅ Good
z.string().min(6, 'Password must be at least 6 characters')

// ❌ Bad
z.string().min(6)
```

### 4. **Chain Validations**
```typescript
// ✅ Good
z.string()
  .min(8, 'Must be at least 8 characters')
  .regex(/[A-Z]/, 'Must contain uppercase')
  .regex(/[0-9]/, 'Must contain number')
```

---

## 🔗 Related Files

- `src/lib/validations.ts` - All Zod schemas
- `src/app/[locale]/checkout/page.tsx` - Example usage
- `drizzle/` - Database migrations
- `docs/DATABASE_REFACTORING.md` - Schema documentation

---

## 📖 Resources

- [Zod Documentation](https://zod.dev/)
- [Zod GitHub](https://github.com/colinhacks/zod)
- [Drizzle Studio Docs](https://orm.drizzle.team/drizzle-studio/overview)
- [TypeScript + Zod Best Practices](https://zod.dev/?id=type-inference)
