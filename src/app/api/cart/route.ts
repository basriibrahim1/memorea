import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import { cartItems } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// GET /api/cart - Get user's cart items
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get locale from query param
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get('locale') || 'id';

    const items = await db.query.cartItems.findMany({
      where: eq(cartItems.userId, session.user.id),
      orderBy: (items, { desc }) => [desc(items.createdAt)],
    });

    // productPrice is already stored in IDR, no conversion needed here
    // Frontend will handle display based on locale

    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching cart:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}

// POST /api/cart - Add item to cart
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { productId, productTitle, productDescription, productPrice, productCategory, productImage, canvaLink, quantity = 1 } = body;

    if (!productId || !productTitle) {
      return NextResponse.json(
        { error: 'Invalid product data' },
        { status: 400 }
      );
    }

    // Check if item already exists in cart
    const existingItem = await db.query.cartItems.findFirst({
      where: and(
        eq(cartItems.userId, session.user.id),
        eq(cartItems.productId, productId)
      ),
    });

    const now = new Date().toISOString();

    if (existingItem) {
      // Update quantity
      await db.update(cartItems).set({
        quantity: existingItem.quantity + quantity,
        updatedAt: now,
      }).where(eq(cartItems.id, existingItem.id));

      return NextResponse.json({ success: true, itemId: existingItem.id, action: 'updated' });
    } else {
      // Create new cart item
      const itemId = `cart_${Date.now()}`;
      
      await db.insert(cartItems).values({
        id: itemId,
        userId: session.user.id,
        productId,
        productTitle,
        productDescription,
        productPrice,
        productCategory,
        productImage,
        canvaLink,
        quantity,
        createdAt: now,
        updatedAt: now,
      });

      return NextResponse.json({ success: true, itemId, action: 'created' });
    }
  } catch (error) {
    console.error('Error adding to cart:', error);
    return NextResponse.json(
      { error: 'Failed to add to cart' },
      { status: 500 }
    );
  }
}

// PATCH /api/cart - Update cart item quantity
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { itemId, quantity } = body;

    if (!itemId || quantity === undefined) {
      return NextResponse.json(
        { error: 'Item ID and quantity required' },
        { status: 400 }
      );
    }

    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      await db.delete(cartItems).where(
        and(
          eq(cartItems.id, itemId),
          eq(cartItems.userId, session.user.id)
        )
      );
      return NextResponse.json({ success: true, action: 'removed' });
    }

    await db.update(cartItems).set({
      quantity,
      updatedAt: new Date().toISOString(),
    }).where(
      and(
        eq(cartItems.id, itemId),
        eq(cartItems.userId, session.user.id)
      )
    );

    return NextResponse.json({ success: true, action: 'updated' });
  } catch (error) {
    console.error('Error updating cart:', error);
    return NextResponse.json(
      { error: 'Failed to update cart' },
      { status: 500 }
    );
  }
}

// DELETE /api/cart - Remove item from cart or clear cart
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get('itemId');
    const clear = searchParams.get('clear');

    if (clear === 'true') {
      // Clear entire cart
      await db.delete(cartItems).where(eq(cartItems.userId, session.user.id));
      return NextResponse.json({ success: true, action: 'cleared' });
    }

    if (itemId) {
      // Remove specific item
      await db.delete(cartItems).where(
        and(
          eq(cartItems.id, itemId),
          eq(cartItems.userId, session.user.id)
        )
      );
      return NextResponse.json({ success: true, action: 'removed' });
    }

    return NextResponse.json(
      { error: 'Item ID or clear parameter required' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error removing from cart:', error);
    return NextResponse.json(
      { error: 'Failed to remove from cart' },
      { status: 500 }
    );
  }
}
