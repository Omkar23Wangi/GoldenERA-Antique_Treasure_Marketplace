import { NextResponse } from 'next/server';
import { db } from '../../../lib/db/index';
import { orders } from '../../../lib/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/purchased-items
// - If query param itemId is provided, returns { purchased: boolean }
// - Otherwise returns { purchasedItemIds: string[] } for all non-cancelled orders
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get('itemId');

    // Only consider orders that are not cancelled
    const activeOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.cancelled, false));

    if (itemId) {
      const purchased = activeOrders.some((order) => {
        const items = Array.isArray(order.items) ? order.items : [];
        return items.some((item) => item?.productId === itemId);
      });
      return NextResponse.json({ purchased });
    }

    const purchasedSet = new Set();
    for (const order of activeOrders) {
      const items = Array.isArray(order.items) ? order.items : [];
      for (const item of items) {
        if (item?.productId) {
          purchasedSet.add(String(item.productId));
        }
      }
    }

    return NextResponse.json({ purchasedItemIds: Array.from(purchasedSet) });
  } catch (error) {
    console.error('Error in GET /api/purchased-items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch purchased items' },
      { status: 500 }
    );
  }
}
