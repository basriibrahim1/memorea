import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import { wishlistItems, products, productTranslations, categories, categoryTranslations } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// GET /api/wishlist - Get user's wishlist items
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get locale from query param
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get('locale') || 'id';

    const items = await db.query.wishlistItems.findMany({
      where: eq(wishlistItems.userId, session.user.id),
      orderBy: (items, { desc }) => [desc(items.createdAt)],
    });

    // Fetch product translations for each item
    const itemsWithTranslations = await Promise.all(
      items.map(async (item) => {
        // Fetch product with translations
        const product = await db.query.products.findFirst({
          where: eq(products.id, item.productId),
          with: {
            translations: {
              where: eq(productTranslations.locale, locale),
            },
            category: {
              with: {
                translations: {
                  where: eq(categoryTranslations.locale, locale),
                },
              },
            },
          },
        });

        const translation = product?.translations?.find(t => t.locale === locale);
        const categoryTranslation = product?.category?.translations?.find(t => t.locale === locale);

        return {
          ...item,
          productTitle: translation?.title || item.productTitle,
          productDescription: translation?.description || item.productDescription,
          productCategory: categoryTranslation?.name || item.productCategory,
        };
      })
    );

    return NextResponse.json(itemsWithTranslations);
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wishlist' },
      { status: 500 }
    );
  }
}

// POST /api/wishlist - Add item to wishlist
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { productId, productTitle, productDescription, productPrice, productCategory, productImage, canvaLink } = body;

    if (!productId || !productTitle) {
      return NextResponse.json(
        { error: 'Invalid product data' },
        { status: 400 }
      );
    }

    // Check if item already exists in wishlist
    const existingItem = await db.query.wishlistItems.findFirst({
      where: and(
        eq(wishlistItems.userId, session.user.id),
        eq(wishlistItems.productId, productId)
      ),
    });

    if (existingItem) {
      return NextResponse.json(
        { error: 'Item already in wishlist', exists: true },
        { status: 400 }
      );
    }

    const itemId = `wishlist_${Date.now()}`;
    const now = new Date().toISOString();

    await db.insert(wishlistItems).values({
      id: itemId,
      userId: session.user.id,
      productId,
      productTitle,
      productDescription,
      productPrice,
      productCategory,
      productImage,
      canvaLink,
      createdAt: now,
    });

    return NextResponse.json({ success: true, itemId });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    return NextResponse.json(
      { error: 'Failed to add to wishlist' },
      { status: 500 }
    );
  }
}

// DELETE /api/wishlist - Remove item from wishlist
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID required' },
        { status: 400 }
      );
    }

    await db.delete(wishlistItems).where(
      and(
        eq(wishlistItems.productId, productId),
        eq(wishlistItems.userId, session.user.id)
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    return NextResponse.json(
      { error: 'Failed to remove from wishlist' },
      { status: 500 }
    );
  }
}
