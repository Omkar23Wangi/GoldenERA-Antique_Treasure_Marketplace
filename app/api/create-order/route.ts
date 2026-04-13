import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '../../../lib/mongodb';
import Order from '../../../models/Order';

export async function POST(request: NextRequest) {
  try {
    const orderData = await request.json();
    
    // Validate input
    if (!orderData.userId || !orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, items' },
        { status: 400 }
      );
    }
    
    // Connect to database
    await connectToDatabase();
    
    // Enforce sold-out uniqueness: check if any items are already purchased
    const productIds: string[] = (orderData.items || []).map((i: any) => i.productId).filter(Boolean);
    if (productIds.length > 0) {
      const existingOrders = await Order.find({
        'items.productId': { $in: productIds },
        cancelled: { $ne: true },
      }).select('items status cancelled');
      if (existingOrders && existingOrders.length > 0) {
        // Determine which productIds are sold
        const soldIds = new Set<string>();
        for (const ord of existingOrders) {
          for (const it of ord.items || []) {
            if (productIds.includes((it as any).productId)) {
              soldIds.add((it as any).productId);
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
    }
    
    // Create the order with initial status history
    const order = new Order({
      ...orderData,
      statusHistory: [{ status: 'pending', timestamp: new Date() }],
    });
    const savedOrder = await order.save();
    
    return NextResponse.json(
      { 
        message: 'Order created successfully',
        order: savedOrder
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create order',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}