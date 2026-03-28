# Database Schema Refactoring Documentation

## ✅ Refactoring Complete (March 28, 2026)

### 🎯 Overview

Complete database schema refactoring with normalization, improved NextAuth integration, and best practices.

---

## 📊 Major Changes

### 1. **Normalized Categories Table**

**Before:**
- Category stored as string in products table
- No category metadata
- Hardcoded category values

**After:**
```typescript
export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  nameEn: text('name_en'),      // English name
  nameId: text('name_id'),      // Indonesian name
  description: text('description'),
  icon: text('icon'),            // Icon or emoji
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});
```

**Benefits:**
- ✅ Multi-language category names
- ✅ Custom icons per category
- ✅ Sort order control
- ✅ Easy to add/remove categories
- ✅ Category metadata (descriptions)

---

### 2. **Enhanced NextAuth Tables**

#### Users Table
```typescript
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: text('email_verified'),     // NEW: For email verification
  password: text('password'),                 // NOW: Nullable for OAuth
  image: text('image'),
  role: text('role').notNull().default('user'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true), // NEW
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});
```

#### Sessions Table
```typescript
export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  sessionToken: text('session_token').notNull().unique(),
  expires: text('expires').notNull(),
  createdAt: text('created_at').notNull(),    // NEW
  updatedAt: text('updated_at').notNull(),    // NEW
});
```

#### Verification Tokens Table
```typescript
export const verificationTokens = sqliteTable('verification_tokens', {
  id: text('id').primaryKey(),                // NEW: Primary key
  identifier: text('identifier').notNull(),
  token: text('token').notNull().unique(),
  expires: text('expires').notNull(),
  createdAt: text('created_at').notNull(),    // NEW
});
```

**Benefits:**
- ✅ Full NextAuth.js compatibility
- ✅ Email verification support
- ✅ OAuth support (password nullable)
- ✅ User activation/deactivation
- ✅ Better session tracking

---

### 3. **Enhanced Products Table**

```typescript
export const products = sqliteTable('products', {
  id: text('id').primaryKey(),
  categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }), // NEW: FK
  slug: text('slug').notNull(),
  lang: text('lang').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  price: real('price').notNull(),              // Always in IDR
  originalPrice: real('original_price'),       // NEW: For discounts
  rating: real('rating').notNull().default(5.0),
  reviewCount: integer('review_count').notNull().default(0), // NEW
  image: text('image'),
  images: text('images'),                      // NEW: JSON array of images
  canvaLink: text('canva_link'),
  downloadCount: integer('download_count').notNull().default(0), // NEW
  isFeatured: integer('is_featured', { mode: 'boolean' }).notNull().default(false), // NEW
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true), // NEW
  metadata: text('metadata'),                  // NEW: JSON for additional data
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});
```

**Benefits:**
- ✅ Category foreign key (normalized)
- ✅ Discount support (originalPrice)
- ✅ Review tracking
- ✅ Multiple images
- ✅ Download analytics
- ✅ Featured products
- ✅ Product activation
- ✅ Flexible metadata

---

### 4. **Enhanced Orders Table**

```typescript
export const orders = sqliteTable('orders', {
  id: text('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  total: real('total').notNull(),
  subtotal: real('subtotal'),                  // NEW
  discount: real('discount').default(0),       // NEW
  status: text('status').notNull().default('completed'),
  paymentMethod: text('payment_method'),       // NEW
  paymentStatus: text('payment_status').default('paid'), // NEW
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone'),
  notes: text('notes'),                        // NEW
  metadata: text('metadata'),                  // NEW
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),     // NEW
});
```

**Benefits:**
- ✅ Order subtotal tracking
- ✅ Discount support
- ✅ Payment method tracking
- ✅ Payment status
- ✅ Order notes
- ✅ Flexible metadata
- ✅ Better timestamps

---

### 5. **Enhanced Chat System**

```typescript
export const chatConversations = sqliteTable('chat_conversations', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  adminId: text('admin_id').references(() => users.id, { onDelete: 'set null' }),
  status: text('status').notNull().default('open'),
  subject: text('subject'),
  priority: text('priority').notNull().default('normal'), // NEW: low|normal|high|urgent
  category: text('category'),                             // NEW: technical|billing|general
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  closedAt: text('closed_at'),
  closedBy: text('closed_by').references(() => users.id, { onDelete: 'set null' }), // NEW
});
```

**Benefits:**
- ✅ Priority levels
- ✅ Conversation categories
- ✅ Track who closed conversation
- ✅ Better conversation management

---

### 6. **Database Relations**

Added full Drizzle ORM relations for type-safe joins:

```typescript
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  cartItems: many(cartItems),
  wishlistItems: many(wishlistItems),
  orders: many(orders),
  chatConversations: many(chatConversations),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  cartItems: many(cartItems),
  wishlistItems: many(wishlistItems),
  orderItems: many(orderItems),
}));

// ... and more
```

**Benefits:**
- ✅ Type-safe joins
- ✅ Auto-completion in IDE
- ✅ No manual join queries
- ✅ Better code maintainability

---

## 📝 Migration Guide

### Step 1: Generate Migration

```bash
npm run db:generate
```

### Step 2: Run Migration

```bash
npm run db:migrate
# Or for development:
npm run db:push
```

### Step 3: Seed Categories

```bash
npm run migrate:categories
```

---

## 🔄 API Changes

### Removed Fields

| Table | Removed Field | Replacement |
|-------|--------------|-------------|
| products | category (string) | categoryId (FK) |
| cartItems | productCategory | - |
| wishlistItems | productCategory | - |
| orderItems | productCategory | - |

### Updated Endpoints

#### GET `/api/products/categories`
**Before:**
```json
["social", "document", "presentation"]
```

**After:**
```json
["social", "document", "presentation", "marketing", "resume"]
```
(Now fetched from categories table)

#### GET `/api/products?category=social`
**Before:** Filtered by string match
**After:** Looks up category ID from slug, then filters

---

## 📊 New Tables

| Table | Purpose |
|-------|---------|
| `categories` | Normalized category data |

## 📈 Indexes (Future Optimization)

While SQLite doesn't support index creation in Drizzle ORM syntax, consider adding these manually for production:

```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
```

---

## ✅ Benefits Summary

| Aspect | Improvement |
|--------|-------------|
| **Normalization** | Categories in separate table |
| **Data Integrity** | Foreign key constraints |
| **Flexibility** | Metadata JSON fields |
| **Multi-language** | Category names in EN/ID |
| **Analytics** | Download count, review count |
| **E-commerce** | Discounts, subtotals, payment tracking |
| **Support** | Chat priority & categories |
| **NextAuth** | Full compatibility |
| **Type Safety** | Drizzle relations |

---

## 🔗 Related Files

- `src/db/schema.ts` - Complete schema definition
- `src/scripts/migrate-categories.ts` - Category seeding script
- `drizzle/` - Migration files
- `docs/BUGFIXES.md` - Related bug fixes

---

## 🚀 Next Steps

1. ✅ Run migration: `npm run db:migrate`
2. ✅ Seed categories: `npm run migrate:categories`
3. ✅ Update product seed script to use categoryId
4. ✅ Test all API endpoints
5. ✅ Update frontend to use category relations

---

## 📚 Resources

- [Drizzle ORM Relations](https://orm.drizzle.team/docs/relations)
- [NextAuth.js Database Models](https://next-auth.js.org/adapters/models)
- [SQLite Foreign Keys](https://www.sqlite.org/foreignkeys.html)
