import { NextResponse } from 'next/server';
import { db } from '../../../lib/db/index';
import { orders } from '../../../lib/db/schema';
import { eq, and, ne, desc, sql } from 'drizzle-orm';

export async function POST(request) {
  try {
    const orderData = await request.json();

    // Validate input
    if (
      !orderData.userId ||
      !orderData.items ||
      !Array.isArray(orderData.items) ||
      orderData.items.length === 0
    ) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, items' },
        { status: 400 }
      );
    }

    // Enforce sold-out uniqueness: check if any items are already purchased
    const productIds = (orderData.items || [])
      .map((i) => i.productId)
      .filter(Boolean);

    if (productIds.length > 0) {
      // Find any active (non-cancelled) orders that contain these productIds
      const existingOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.cancelled, false));

      const soldIds = new Set();
      for (const ord of existingOrders) {
        const items = Array.isArray(ord.items) ? ord.items : [];
        for (const item of items) {
          if (item?.productId && productIds.includes(item.productId)) {
            soldIds.add(item.productId);
          }
        }
      }

      if (soldIds.size > 0) {
        return NextResponse.json(
          {
            error: 'Some items are already sold',
            soldProductIds: Array.from(soldIds),
          },
          { status: 409 }
        );
      }
    }

    // Create the order
    const statusHistory = [{ status: 'pending', timestamp: new Date().toISOString() }];

    const [savedOrder] = await db
      .insert(orders)
      .values({
        userId: orderData.userId,
        items: orderData.items,
        totalAmount: String(orderData.totalAmount),
        status: orderData.status || 'pending',
        statusHistory,
        shippingAddress: orderData.shippingAddress,
        paymentMethod: orderData.paymentMethod,
        trackingNumber: orderData.trackingNumber || null,
        estimatedDelivery: orderData.estimatedDelivery || null,
        cancelled: orderData.cancelled || false,
        isNewUpdate: false,
      })
      .returning();

    return NextResponse.json(
      {
        message: 'Order created successfully',
        order: savedOrder,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      {
        error: 'Failed to create order',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
