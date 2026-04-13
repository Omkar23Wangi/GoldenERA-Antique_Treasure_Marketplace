import { NextRequest, NextResponse } from 'next/server';
export const runtime = 'nodejs';
import { sendOrderConfirmationEmail } from '../../../lib/email';

export async function POST(request: NextRequest) {
  try {
    const { email, orderId, totalAmount, items, deliveryDate, paymentMethod } = await request.json();
    
    // Validate input
    if (!email || !orderId || totalAmount === undefined || !items || !Array.isArray(items)) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Send order confirmation email
    await sendOrderConfirmationEmail(email, orderId, totalAmount, items, deliveryDate, paymentMethod);
    
    return NextResponse.json(
      { message: 'Order confirmation email sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error sending order confirmation email:', error);
    return NextResponse.json(
      { 
        error: 'Failed to send order confirmation email',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}