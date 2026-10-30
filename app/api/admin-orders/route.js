import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { db } from '../../../lib/db/index';
import { orders, users } from '../../../lib/db/schema';
import { desc } from 'drizzle-orm';

export async function GET(request) {
  try {
    // Fetch all orders sorted by newest first
    const allOrders = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt));

    // Fetch all users to create a lookup map
    const allUsers = await db.select().from(users);
    const userMap = new Map();
    allUsers.forEach((user) => {
      userMap.set(String(user.id), user);
    });

    // Return simplified order data with user information
    const simplifiedOrders = allOrders.map((order) => {
      const user = userMap.get(String(order.userId));
      return {
        id: String(order.id),
        userId: order.userId,
        userName: user ? user.name : 'Unknown User',
        userEmail: user ? user.email : 'Unknown Email',
        userAddress: user ? user.address : 'Unknown Address',
        items: (Array.isArray(order.items) ? order.items : []).map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        itemsCount: Array.isArray(order.items) ? order.items.length : 0,
        totalAmount: Number(order.totalAmount) || 0,
        status: order.status,
        cancelled: order.cancelled,
        createdAt: order.createdAt,
      };
    });

    return NextResponse.json(
      {
        message: 'Orders fetched successfully',
        count: allOrders.length,
        orders: simplifiedOrders,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin orders API: Error fetching orders:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch orders',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
