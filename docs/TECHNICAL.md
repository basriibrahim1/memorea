# Memorea - Technical Documentation

## Architecture Overview

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Header    │  │   Footer    │  │   Page Components   │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
│         │                │                    │              │
│         └────────────────┴────────────────────┘              │
│                           │                                  │
│                  ┌────────▼────────┐                         │
│                  │  State Management │                       │
│                  │   (Zustand)      │                        │
│                  └─────────────────┘                         │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Application Layer                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Services  │  │   Utils     │  │   Validations       │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                        API Layer                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  /api/auth  │  │ /api/products│ │  /api/orders       │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  /api/cart  │  │ /api/wishlist│ │  /api/user         │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Data Layer                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  Drizzle    │  │   SQLite    │  │   Schema            │ │
│  │    ORM      │  │   Database  │  │   Definitions       │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Architecture

### Page Components

```
src/app/[locale]/
├── page.tsx              # Homepage (Client Component)
├── layout.tsx            # Locale layout (Server Component)
├── cart/
│   └── page.tsx          # Shopping cart
├── checkout/
│   └── page.tsx          # Checkout flow
├── dashboard/
│   └── page.tsx          # User dashboard
├── products/
│   └── [slug]/
│       └── page.tsx      # Product detail
├── success/
│   └── page.tsx          # Order success
└── wishlist/
    └── page.tsx          # Wishlist page
```

### Shared Components

```
src/components/
├── ui/                   # Base UI components
│   ├── badge.tsx
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   ├── label.tsx
│   ├── price.tsx        # Price display with currency
│   └── rating.tsx
├── Header.tsx           # Site header with navigation
├── Footer.tsx           # Site footer
├── ProductCard.tsx      # Product card component
├── CategoryFilter.tsx   # Category filter buttons
├── LoginModal.tsx       # Authentication modal
├── AuthProvider.tsx     # Session provider wrapper
└── ThemeProvider.tsx    # Theme provider wrapper
```

---

## State Management

### Zustand Stores

#### Cart Store
```typescript
interface CartState {
  items: CartItem[];
  isLoading: boolean;
  addItem: (product: Product) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getTotal: () => number;
  getItemCount: () => number;
  refreshCart: () => Promise<void>;
}
```

#### Wishlist Store
```typescript
interface WishlistState {
  items: WishlistItem[];
  isLoading: boolean;
  addItem: (product: Product) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  toggleItem: (product: Product) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}
```

### State Flow

```
User Action → Store Action → API Call → Database
                                      ↓
                              Response → Store Update → UI Update
```

---

## Data Flow

### Product Display Flow

```
1. Page Load
   ↓
2. useEffect triggers
   ↓
3. ProductService.getProducts(locale)
   ↓
4. API: GET /api/products?locale={locale}
   ↓
5. Database Query (with translations)
   ↓
6. Transform data (prices, categories)
   ↓
7. Return to component
   ↓
8. Update state
   ↓
9. Render products
```

### Add to Cart Flow

```
1. User clicks "Add to Cart"
   ↓
2. Check authentication
   ↓
3. cartStore.addItem(product)
   ↓
4. API: POST /api/cart
   ↓
5. Database: INSERT cart_items
   ↓
6. Success response
   ↓
7. refreshCart()
   ↓
8. Update UI (badge count)
   ↓
9. Show toast notification
```

### Checkout Flow

```
1. User fills checkout form
   ↓
2. Validate form (Zod)
   ↓
3. Submit order
   ↓
4. API: POST /api/orders
   ↓
5. Database Transaction:
   - INSERT orders
   - INSERT order_items
   ↓
6. Clear cart
   ↓
7. Redirect to /success
   ↓
8. Fetch order details
   ↓
9. Display order confirmation
```

---

## Database Schema

### Entity Relationship Diagram

```
users (1) ──────< (N) cart_items
  │
  ├────── (1) ──────< (N) orders
  │                      │
  │                      └── (1) ──────< (N) order_items
  │
  ├────── (1) ──────< (N) wishlist_items
  │
  └────── (1) ──────< (N) chat_conversations

categories (1) ──────< (N) products
     │                       │
     └── (1) ──────< (N) category_translations
                           │
     └── (1) ──────< (N) product_translations
                           │
     └── (1) ──────< (N) product_prices
```

### Key Relationships

```sql
-- User has many cart items
cart_items.user_id → users.id

-- User has many orders
orders.user_id → users.id

-- Order has many order items
order_items.order_id → orders.id

-- Category has many products
products.category_id → categories.id

-- Product has many translations
product_translations.product_id → products.id
product_prices.product_id → products.id
```

---

## API Design

### RESTful Endpoints

#### Products
```
GET    /api/products              # List products
GET    /api/products?locale=en    # With locale
GET    /api/products?category=social  # Filter by category
GET    /api/products?search=resume    # Search products
GET    /api/products/[slug]     # Get single product
GET    /api/products/categories # Get categories
GET    /api/products/related    # Get related products
```

#### Cart
```
GET    /api/cart                # Get user's cart
POST   /api/cart                # Add to cart
PATCH  /api/cart                # Update cart
DELETE /api/cart?itemId=xxx     # Remove item
DELETE /api/cart?clear=true     # Clear cart
```

#### Orders
```
GET    /api/orders              # Get user's orders
GET    /api/orders/[orderNumber] # Get order details
POST   /api/orders              # Create order
```

#### Wishlist
```
GET    /api/wishlist            # Get wishlist
POST   /api/wishlist            # Add to wishlist
DELETE /api/wishlist?productId=xxx # Remove item
```

### Response Format

```typescript
// Success response
{
  success: true,
  data: { ... },
  error: null
}

// Error response
{
  success: false,
  data: null,
  error: {
    code: string,
    message: string
  }
}
```

---

## Authentication Flow

### NextAuth.js Configuration

```typescript
// Providers: Credentials
// Strategy: JWT
// Session: JWT

// Flow:
1. User submits login form
2. Credentials validated against database
3. JWT token generated
4. Token stored in session cookie
5. Subsequent requests include token
6. Token validated on protected routes
```

### Protected Routes

```typescript
// Middleware protection
if (!session && !isPublicRoute) {
  return NextResponse.redirect('/login');
}

// Component protection
if (!session) {
  return <LoginModal />;
}
```

---

## Internationalization

### Implementation

```typescript
// File structure
src/i18n/
├── messages/
│   ├── en.json
│   └── id.json
├── config.ts        # Locale configuration
└── request.ts       # Middleware for locale detection

// Usage in components
import { useTranslations } from 'next-intl';

const t = useTranslations();
<h1>{t('home.title')}</h1>
```

### URL Structure

```
/                    → Redirects to /id
/id                  → Indonesian (default)
/en                  → English
/id/products/slug    → Indonesian product page
/en/products/slug    → English product page
```

### Price Localization

```typescript
// Storage: Both currencies in database
prices: {
  IDR: 75000,
  USD: 5.00
}

// Display based on locale
locale === 'id' → Display IDR (Rp 75.000)
locale === 'en' → Display USD ($5.00)
```

---

## Performance Optimizations

### Client-Side

1. **Code Splitting**
   - Automatic with Next.js App Router
   - Dynamic imports for heavy components

2. **Image Optimization**
   - Placeholder icons (emoji)
   - Lazy loading for below-fold images

3. **State Management**
   - Zustand for minimal re-renders
   - Persisted state with localStorage

4. **Animations**
   - Framer Motion with GPU acceleration
   - Reduced motion for accessibility

### Server-Side

1. **Database**
   - Indexed columns (slug, user_id)
   - Efficient queries with Drizzle ORM

2. **Caching**
   - Static generation for homepage
   - Dynamic rendering for user data

3. **API Optimization**
   - Single query for products + translations
   - Batch operations for cart/wishlist

---

## Security Measures

### Authentication
- JWT tokens with expiration
- Secure cookie storage
- Password hashing (bcrypt)

### Authorization
- Role-based access control
- Protected API routes
- User ownership validation

### Data Validation
- Zod schemas for input validation
- Server-side validation
- SQL injection prevention (Drizzle ORM)

### XSS Prevention
- React automatic escaping
- Sanitized user input
- Content Security Policy headers

---

## Error Handling

### Client-Side

```typescript
try {
  await apiCall();
} catch (error) {
  toast.error('Operation failed', {
    description: error.message
  });
}
```

### Server-Side

```typescript
try {
  // Database operation
} catch (error) {
  console.error('Error:', error);
  return NextResponse.json(
    { error: 'Failed to process request' },
    { status: 500 }
  );
}
```

### Error Boundaries

- `not-found.tsx` for 404 pages
- Global error handling in layout
- Graceful degradation for failed API calls

---

## Testing Strategy

### Manual Testing Checklist

- [ ] User registration and login
- [ ] Product browsing and filtering
- [ ] Add to cart and wishlist
- [ ] Checkout flow
- [ ] Order history in dashboard
- [ ] Language switching (EN/ID)
- [ ] Theme switching (Light/Dark)
- [ ] Mobile responsiveness
- [ ] Search functionality

### API Testing

```bash
# Test products endpoint
curl http://localhost:3000/api/products?locale=id

# Test cart (requires auth)
curl -H "Cookie: session=xxx" http://localhost:3000/api/cart
```

---

## Deployment Guide

### Environment Setup

```bash
# Production environment variables
NEXTAUTH_SECRET=<strong-secret>
NEXTAUTH_URL=https://yourdomain.com
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
DATABASE_URL=file:./prod.db
```

### Build Process

```bash
# 1. Install dependencies
npm ci

# 2. Generate migrations
npm run db:generate

# 3. Run migrations
npm run db:migrate

# 4. Seed data (optional)
npm run seed:all

# 5. Build application
npm run build

# 6. Start server
npm run start
```

### Monitoring

- Application logs
- Database performance
- Error tracking
- User analytics

---

## Future Enhancements

### Planned Features
- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] Admin dashboard
- [ ] Product reviews
- [ ] Advanced analytics
- [ ] Multi-currency support
- [ ] Social media integration

### Performance Goals
- [ ] Lighthouse score > 90
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3.5s
- [ ] Core Web Vitals compliance

---

**Last Updated:** March 2026  
**Version:** 1.0.0
