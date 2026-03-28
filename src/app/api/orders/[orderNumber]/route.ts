import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import { orders, orderItems, products, productTranslations, categories, categoryTranslations } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// GET /api/orders/[orderNumber] - Get order by order number
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { orderNumber } = await params;
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get('locale') || 'id';

    // Get order by order number and user ID
    const order = await db.query.orders.findFirst({
      where: and(
        eq(orders.orderNumber, orderNumber),
        eq(orders.userId, session.user.id)
      ),
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Get order items with product translations
    const orderItemsData = await db.query.orderItems.findMany({
      where: eq(orderItems.orderId, order.id),
    });

    // Fetch product translations for each item
    const itemsWithTranslations = await Promise.all(
      orderItemsData.map(async (item) => {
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

    return NextResponse.json({
      ...order,
      items: itemsWithTranslations,
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}
