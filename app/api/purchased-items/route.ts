import { NextResponse } from 'next/server';
import connectToDatabase from '../../../lib/mongodb';
import Order from '../../../models/Order';

// GET /api/purchased-items
// - If query param itemId is provided, returns { purchased: boolean }
// - Otherwise returns { purchasedItemIds: string[] } for all non-cancelled orders
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get('itemId');

    await connectToDatabase();

    // Only consider orders that are not cancelled
    const orderQuery = { cancelled: { $ne: true }, status: { $ne: 'cancelled' } } as any;

    if (itemId) {
      const order = await Order.findOne({ ...orderQuery, 'items.productId': itemId });
      return NextResponse.json({ purchased: !!order });
    }

    const orders = await Order.find(orderQuery, { items: 1 });

    const purchasedSet = new Set<string>();
    for (const order of orders) {
      for (const item of order.items || []) {
        if (item?.productId) {
          purchasedSet.add(String(item.productId));
        }
      }
    }

    return NextResponse.json({ purchasedItemIds: Array.from(purchasedSet) });
  } catch (error) {
    console.error('Error in GET /api/purchased-items:', error);
    return NextResponse.json({ error: 'Failed to fetch purchased items' }, { status: 500 });
  }
}