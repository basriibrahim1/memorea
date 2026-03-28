# 404 Not Found Handling

## ✅ Implementation Complete

### 📁 Files Created

1. **`src/app/not-found.tsx`** - Global 404 page
2. **`src/app/[locale]/not-found.tsx`** - Localized 404 page
3. **`src/app/[locale]/layout.tsx`** - Updated with locale validation

---

## 🔒 How It Works

### 1. Invalid Locale Handling

When a user accesses an invalid locale (e.g., `/xyz/something`):

```
User visits: /xyz/page
     ↓
Middleware redirects to default locale
     ↓
URL becomes: /id/xyz/page
     ↓
Route not found → 404 page displayed
```

**Behavior:** Redirect to default locale + show 404

### 2. Invalid Path with Valid Locale

When a user accesses a valid locale but invalid path:

```
User visits: /id/nonexistent-page
     ↓
Locale is valid (id)
     ↓
Route not found
     ↓
Localized 404 page displayed
```

**Behavior:** Show localized 404 page

### 3. Root Level 404

For any unmatched routes at root level:

```
User visits: /nonexistent
     ↓
No matching route
     ↓
Global 404 page displayed
```

**Behavior:** Show global 404 page

---

## 🎨 404 Page Features

### Localized Content

The 404 page automatically adapts to the locale:

```typescript
// Indonesian (/id/...)
- Title: "Halaman Tidak Ditemukan"
- Description: "Maaf, halaman yang Anda cari tidak dapat ditemukan."
- Buttons: "Kembali ke Beranda", "Kembali"

// English (/en/...)
- Title: "Page Not Found"
- Description: "Sorry, the page you're looking for doesn't exist."
- Buttons: "Back to Home", "Go Back"
```

### UI Features

- ✅ Animated 404 text with gradient
- ✅ Animated search icon 🔍
- ✅ Smooth fade-in animations
- ✅ Responsive design (mobile & desktop)
- ✅ Dark mode support
- ✅ "Back to Home" button
- ✅ "Go Back" button (browser history)
- ✅ Search suggestion box

---

## 🧪 Testing

### Test Invalid Locale

```bash
# This will redirect to /id/invalid and show 404
curl http://localhost:3000/invalid

# Or visit in browser:
http://localhost:3000/xyz
http://localhost:3000/foo/bar
```

### Test Invalid Path (Valid Locale)

```bash
# This will show 404 directly
curl http://localhost:3000/id/nonexistent-page
curl http://localhost:3000/en/invalid-path
```

### Test Valid Routes

```bash
# These should work normally
http://localhost:3000/id
http://localhost:3000/en
http://localhost:3000/id/products
http://localhost:3000/en/cart
```

---

## 📝 Code Examples

### Triggering 404 Programmatically

In your pages or components:

```typescript
import { notFound } from 'next/navigation';

// In a server component
export default async function ProductPage({ params }) {
  const product = await getProduct(params.slug);
  
  if (!product) {
    notFound(); // Triggers 404 page
  }
  
  return <div>...</div>;
}

// In a client component
function MyComponent() {
  const handleNotFound = () => {
    notFound();
  };
  
  return <button onClick={handleNotFound}>Trigger 404</button>;
}
```

### Custom 404 in API Routes

```typescript
// src/app/api/products/[slug]/route.ts
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  const product = await findProduct(params.slug);
  
  if (!product) {
    return NextResponse.json(
      { error: 'Product not found' },
      { status: 404 }
    );
  }
  
  return NextResponse.json(product);
}
```

---

## 🎯 Behavior Summary

| Scenario | Behavior | Example |
|----------|----------|---------|
| Invalid locale | Redirect to default + 404 | `/xyz/page` → `/id/xyz/page` (404) |
| Valid locale, invalid path | Show localized 404 | `/id/invalid` → 404 page |
| Root level invalid | Show global 404 | `/invalid` → 404 page |
| Valid route | Normal rendering | `/id/products` → Products page |

---

## 🎨 Customization

### Change 404 Page Design

Edit `src/app/[locale]/not-found.tsx`:

```tsx
export default function NotFoundPage() {
  // Customize the UI here
  return (
    <div className="...">
      {/* Your custom 404 design */}
    </div>
  );
}
```

### Change Redirect Behavior

Edit `src/i18n/routing.ts`:

```typescript
export const routing = defineRouting({
  locales: ['en', 'id'],
  defaultLocale: 'id',
  localePrefix: 'always',
  // Add custom behavior here
});
```

---

## ✅ Checklist

- [x] Global 404 page created
- [x] Localized 404 page created
- [x] Root layout fixed
- [x] Locale layout validates locale
- [x] 404 page is responsive
- [x] 404 page supports dark mode
- [x] 404 page has animations
- [x] 404 page is localized (EN/ID)
- [x] Build passes successfully
- [x] 404 pages tested and working

---

## 🔗 Related Documentation

- [Next.js not-found](https://nextjs.org/docs/app/api-reference/file-conventions/not-found)
- [next-intl Routing](https://next-intl.dev/docs/getting-started/app-router/with-i18n-routing)
- [Error Handling](./ERROR_HANDLING.md)
