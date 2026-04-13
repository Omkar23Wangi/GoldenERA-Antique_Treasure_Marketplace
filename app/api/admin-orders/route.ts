import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import connectToDatabase from '../../../lib/mongodb';
import Order from '../../../models/Order';
import User from '../../../models/User';
import { IOrderItem } from '../../../models/Order';
import { IUser } from '../../../models/User';

export async function GET(request: NextRequest) {
  try {

    // Connect to database
    await connectToDatabase();

    // Fetch all orders with user information
    const orders = await Order.find().sort({ createdAt: -1 });

    // Fetch all users to create a lookup map
    const users = await User.find({}, 'name email address');
    const userMap = new Map<string, IUser>();
    users.forEach(user => {
      userMap.set(user._id.toString(), user);
    });


    // Return simplified order data with user information
    const simplifiedOrders = orders.map((order: any) => {
      // Get user information from the lookup map
      const user = userMap.get(order.userId.toString());

      return {
        id: order._id.toString(),
        userId: order.userId,
        userName: user ? user.name : 'Unknown User',
        userEmail: user ? user.email : 'Unknown Email',
        userAddress: user ? user.address : 'Unknown Address',
        items: order.items?.map((item: IOrderItem) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })) || [],
        itemsCount: order.items?.length || 0,
        totalAmount: order.totalAmount,
        status: order.status,
        cancelled: order.cancelled,
        createdAt: order.createdAt
      };
    });

    return NextResponse.json(
      {
        message: 'Orders fetched successfully',
        count: orders.length,
        orders: simplifiedOrders
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin orders API: Error fetching orders:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch orders',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}