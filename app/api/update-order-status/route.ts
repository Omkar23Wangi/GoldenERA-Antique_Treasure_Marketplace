import { NextRequest, NextResponse } from 'next/server';
import { updateOrderStatus } from '../../../lib/orderService';
import { sendOrderStatusUpdateEmail } from '../../../lib/email';

export async function POST(request: NextRequest) {
  try {
    const { orderId, status, userEmail, orderDetails } = await request.json();
    
    // Validate input
    // Only require orderId and status to perform the update; email/details are optional
    if (!orderId || !status) {
      return NextResponse.json(
        { error: 'Missing required fields: orderId, status' },
        { status: 400 }
      );
    }
    
    // Update order status in database
    const updatedOrder = await updateOrderStatus(orderId, status);
    
    if (!updatedOrder) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }
    
    // Attempt to send status update email, but don't fail the request on email errors
    if (userEmail && orderDetails) {
      try {
        await sendOrderStatusUpdateEmail(userEmail, orderId, status, orderDetails);
      } catch (emailErr) {
        console.warn('Email sending failed, returning success for order status update:', emailErr);
      }
    }
    
    return NextResponse.json(
      { 
        message: 'Order status updated successfully',
        order: updatedOrder
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating order status:', error);
    return NextResponse.json(
      { 
        error: 'Failed to update order status',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}