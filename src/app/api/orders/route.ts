import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import { orders, orderItems } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

// GET /api/orders - Get all orders for current user
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get locale from request headers or query param
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get('locale') || 'id';

    const userOrders = await db.query.orders.findMany({
      where: eq(orders.userId, session.user.id),
      orderBy: [desc(orders.createdAt)],
    });

    // Get items for each order - prices are already stored in IDR
    const ordersWithItems = await Promise.all(
      userOrders.map(async (order) => {
        const items = await db.query.orderItems.findMany({
          where: eq(orderItems.orderId, order.id),
        });

        return {
          ...order,
          items: items,
        };
      })
    );

    return NextResponse.json(ordersWithItems);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// POST /api/orders - Create new order
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { orderNumber, total, customer, items } = body;

    if (!orderNumber || !total || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Invalid order data' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const orderId = `order_${Date.now()}`;

    // Create order
    await db.insert(orders).values({
      id: orderId,
      orderNumber,
      userId: session.user.id,
      total,
      status: 'completed',
      customerName: customer.fullName,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      createdAt: now,
      updatedAt: now,
    });

    // Create order items
    for (const item of items) {
      const itemId = `item_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

      await db.insert(orderItems).values({
        id: itemId,
        orderId,
        productId: item.id,
        productTitle: item.title,
        productDescription: item.description,
        productPrice: item.price,
        productCategory: item.category,
        productImage: item.image,
        canvaLink: item.canva_link,
        quantity: item.quantity || 1,
        createdAt: now,
      });
    }

    return NextResponse.json({ 
      success: true, 
      orderId,
      orderNumber 
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
