# Memorea - Premium Canva Template Marketplace

A modern, full-featured e-commerce platform for buying and selling premium Canva templates. Built with Next.js 16, React 19, TypeScript, Drizzle ORM, and NextAuth.js.

[![Next.js](https://img.shields.io/badge/Next.js-16.2.1-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0.0-blue?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-0.45.1-cyan)](https://orm.drizzle.team/)

---

## 🌟 Features

### Core Features
- **🛍️ Product Catalog** - Browse premium Canva templates with advanced filtering
- **🔍 Search & Filter** - Real-time search and category-based filtering
- **🛒 Shopping Cart** - Full cart management with persistent storage
- **❤️ Wishlist** - Save favorite templates for later
- **💳 Checkout System** - Streamlined checkout process
- **📦 Order Management** - View purchase history in dashboard
- **🌐 Multi-language** - Indonesian (ID) and English (EN) support
- **🎨 Responsive Design** - Optimized for desktop, tablet, and mobile
- **🌙 Dark Mode** - Automatic theme switching
- **💬 Live Chat** - Customer support system
- **🤖 AI Assistant** - Built-in AI agent for help

### Authentication & Security
- **🔐 NextAuth.js** - Secure authentication with credentials
- **👥 Role-based Access** - User and Admin roles
- **🛡️ Protected Routes** - Authentication middleware
- **📧 Session Management** - Persistent sessions

### SEO & Performance
- **📈 SEO Optimized** - Meta tags, OpenGraph, structured data
- **⚡ Fast Loading** - Optimized fonts, lazy loading
- **📱 Mobile-First** - Responsive design with Tailwind CSS
- **♿ Accessible** - WCAG compliant components

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ 
- npm or yarn

### Installation

```bash
# Clone repository
git clone <repository-url>
cd memorea

# Install dependencies
npm install

# Setup environment variables
cp .env.local.example .env.local
# Edit .env.local with your configuration

# Setup database
npm run db:generate
npm run db:migrate
npm run seed:all

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📋 Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| **Framework** | Next.js 16.2 (App Router) | 16.2.1 |
| **Language** | TypeScript | 5.3.0 |
| **Database** | SQLite + Drizzle ORM | 0.45.1 |
| **Auth** | NextAuth.js | Latest |
| **State** | Zustand | Latest |
| **Styling** | Tailwind CSS | Latest |
| **i18n** | next-intl | 4.x |
| **Icons** | Lucide React | Latest |
| **Animations** | Framer Motion | Latest |
| **Forms** | React Hook Form + Zod | Latest |
| **UI Components** | Radix UI | Latest |

---

## 📁 Project Structure

```
memorea/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── [locale]/           # i18n routes (/en, /id)
│   │   │   ├── page.tsx        # Homepage
│   │   │   ├── cart/           # Shopping cart
│   │   │   ├── checkout/       # Checkout page
│   │   │   ├── dashboard/      # User dashboard
│   │   │   ├── products/       # Product pages
│   │   │   ├── success/        # Order success
│   │   │   └── wishlist/       # Wishlist page
│   │   └── api/                # API endpoints
│   │       ├── auth/           # NextAuth routes
│   │       ├── cart/           # Cart operations
│   │       ├── orders/         # Order management
│   │       ├── products/       # Product CRUD
│   │       └── wishlist/       # Wishlist operations
│   ├── auth/                   # NextAuth configuration
│   ├── components/             # React components
│   │   ├── ui/                 # Base UI components
│   │   ├── Header.tsx          # Site header
│   │   ├── Footer.tsx          # Site footer
│   │   ├── ProductCard.tsx     # Product card
│   │   └── LoginModal.tsx      # Auth modal
│   ├── db/                     # Database
│   │   ├── schema.ts           # Drizzle schema
│   │   └── index.ts            # DB connection
│   ├── i18n/                   # Internationalization
│   │   ├── messages/           # Translation files
│   │   ├── config.ts           # i18n config
│   │   └── request.ts          # i18n middleware
│   ├── lib/                    # Utilities
│   │   ├── format.ts           # Price formatting
│   │   ├── validations.ts      # Zod schemas
│   │   └── cn.ts               # Class merger
│   ├── services/               # Business logic
│   │   └── productService.ts   # Product service
│   ├── stores/                 # Zustand stores
│   │   ├── cartStore.ts        # Cart state
│   │   └── wishlistStore.ts    # Wishlist state
│   ├── types/                  # TypeScript types
│   │   └── index.ts            # Type definitions
│   └── middleware.ts           # Next.js middleware
├── drizzle/                    # Database migrations
├── public/                     # Static assets
├── docs/                       # Documentation
├── .env.local                  # Environment variables
├── drizzle.config.ts           # Drizzle config
├── next.config.mjs             # Next.js config
├── tailwind.config.js          # Tailwind config
└── tsconfig.json               # TypeScript config
```

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (port 3000) |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run type-check` | TypeScript validation |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:migrate` | Run database migrations |
| `npm run db:push` | Push schema to database |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run seed:all` | Seed all sample data |
| `npm run seed:admin` | Seed admin user |
| `npm run seed:users` | Seed sample users |
| `npm run seed:products` | Seed products |
| `npm run seed:categories` | Seed categories |

---

## 🔐 Environment Variables

Create `.env.local` in the root directory:

```env
# Authentication
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Database (auto-configured for SQLite)
DATABASE_URL=file:./memorea.db
```

### Generate Secret Key

```bash
openssl rand -base64 32
```

---

## 🗄 Database Schema

### Core Tables

| Table | Description | Key Fields |
|-------|-------------|------------|
| `users` | User accounts | id, email, role, password |
| `categories` | Product categories | id, slug, translations |
| `category_translations` | Category names (multi-lang) | category_id, locale, name |
| `products` | Product catalog | id, slug, category_id, is_featured |
| `product_translations` | Product content (multi-lang) | product_id, locale, title, description |
| `product_prices` | Product pricing (multi-currency) | product_id, currency, amount |
| `cart_items` | Shopping cart | user_id, product_id, quantity |
| `wishlist_items` | Saved products | user_id, product_id |
| `orders` | Order history | user_id, total, status |
| `order_items` | Order line items | order_id, product_id, quantity |
| `chat_conversations` | Support chat | user_id, admin_id, status |
| `chat_messages` | Chat messages | conversation_id, message |

### Multi-language Support

Products and categories use a translation pattern:
- Base table stores common data (slug, images, prices)
- Translation tables store locale-specific content (title, description, name)

---

## 🌍 Internationalization

### Supported Locales
- `/id` - Indonesian (default)
- `/en` - English

### Implementation
- **next-intl** for routing and translations
- Messages stored in `src/i18n/messages/`
- Locale detected from URL path
- Prices auto-converted (IDR ↔ USD)

### Price Conversion
- 1 USD = 15,000 IDR (fixed rate)
- Prices stored in database as IDR and USD
- Display based on user's locale

---

## 👤 Demo Accounts

### Admin Account
```
Email: admin@memorea.com
Password: admin123
Role: Admin
```

### User Account
```
Email: tes@memorea.com
Password: 123
Role: User
```

---

## 🛍 Product Management

### Product Structure

```typescript
interface Product {
  id: string;
  slug: string;
  title: string;           // Localized
  description: string;     // Localized
  prices: {
    IDR: number;          // Indonesian Rupiah
    USD: number;          // US Dollar
  };
  category: string;        // Localized name
  categorySlug: string;    // For filtering
  rating: number;
  image: string | null;
  canvaLink: string | null;
  isFeatured: boolean;
}
```

### Categories
- **Social Media** / Media Sosial
- **Documents** / Dokumen
- **Presentations** / Presentasi
- **Marketing** / Pemasaran
- **Resume & CV** / Resume & CV

---

## 🚀 Deployment

### Production Build

```bash
# Build application
npm run build

# Start production server
npm run start
```

### Environment Variables (Production)

```env
NEXTAUTH_SECRET=<strong-production-secret>
NEXTAUTH_URL=https://yourdomain.com
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

### Recommended Platforms

| Platform | Use Case |
|----------|----------|
| **Vercel** | Best for Next.js (recommended) |
| **Railway** | Database hosting |
| **Supabase** | PostgreSQL database |

### Deployment Checklist
- [ ] Set production `NEXTAUTH_SECRET`
- [ ] Update `NEXTAUTH_URL` to production domain
- [ ] Run database migrations
- [ ] Seed initial data
- [ ] Configure SSL/HTTPS
- [ ] Set up monitoring
- [ ] Enable caching

---

## 🛠 Troubleshooting

### Database Issues

```bash
# Reset database
rm memorea.db
npm run db:migrate
npm run seed:all
```

### Build Errors

```bash
# Clear Next.js cache
rm -rf .next
npm run build
```

### Hydration Mismatch

Ensure client components have `'use client'` directive when using:
- React hooks (useState, useEffect)
- Browser APIs (window, localStorage)
- Event handlers

### Authentication Issues

```bash
# Regenerate secret key
openssl rand -base64 32

# Update .env.local
NEXTAUTH_SECRET=<new-secret>
```

### i18n Routing

- All routes must include locale: `/{locale}/path`
- Use `useParams()` to get current locale
- Use `router.push()` for navigation

---

## 📊 API Endpoints

### Products
- `GET /api/products` - List all products
- `GET /api/products/[slug]` - Get product by slug
- `GET /api/products/categories` - Get categories
- `GET /api/products/related` - Get related products

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add to cart
- `PATCH /api/cart` - Update cart
- `DELETE /api/cart` - Clear cart

### Orders
- `GET /api/orders` - Get user's orders
- `GET /api/orders/[orderNumber]` - Get order details
- `POST /api/orders` - Create order

### Wishlist
- `GET /api/wishlist` - Get user's wishlist
- `POST /api/wishlist` - Add to wishlist
- `DELETE /api/wishlist` - Remove from wishlist

### Users
- `GET /api/users` - Get all users (admin only)
- `GET /api/user/me` - Get current user

---

## 📄 License

Private and proprietary.

---

## 🤝 Support

For technical details, see [docs/TECHNICAL.md](./docs/TECHNICAL.md)

**Built with ❤️ using Next.js 16 and React 19**
