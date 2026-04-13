import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '../../../lib/email';

export async function POST(request: NextRequest) {
  try {
    const { userEmail, orderId, items, adminEmail } = await request.json();

    // Validate input
    if (!userEmail || !orderId || !items || !Array.isArray(items) || !adminEmail) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Send cancellation email to user
    await sendCancellationEmailToUser(userEmail, orderId, items);

    // Send cancellation notification to admin
    await sendCancellationNotificationToAdmin(adminEmail, userEmail, orderId, items);

    return NextResponse.json(
      { message: 'Cancellation notifications sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error sending cancellation notifications:', error);
    return NextResponse.json(
      {
        error: 'Failed to send cancellation notifications',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

async function sendCancellationEmailToUser(
  email: string,
  orderId: string,
  items: { name: string; quantity: number; price: number }[]
) {
  const subject = `GoldenEra - Order Cancellation #${orderId}`;
  const itemsList = items
    .map(
      (item) => `
        <tr>
          <td style="padding: 12px 15px; border-bottom: 1px solid #eee; color: #333; font-weight: 500;">${item.name}</td>
          <td style="padding: 12px 15px; border-bottom: 1px solid #eee; color: #555; text-align: center;">${item.quantity}</td>
          <td style="padding: 12px 15px; border-bottom: 1px solid #eee; color: #555; text-align: right;">₹${(item.price * item.quantity).toLocaleString('en-IN')}</td>
        </tr>
      `
    )
    .join('');

  const html = `
    <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background-color: #fdfbf7; padding: 0; border-radius: 8px; overflow: hidden; border: 1px solid #eaddcf; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
      <div style="background-color: #8B4513; padding: 30px 20px; text-align: center; border-bottom: 3px solid #d4af37;">
        <img src="cid:glogo" alt="Golden ERA Logo" style="max-width: 80px; height: auto; display: block; margin: 0 auto 15px auto;" />
        <h1 style="color: #ffffff; margin: 0; font-family: 'Georgia', serif; font-weight: normal; letter-spacing: 2px;">Golden ERA</h1>
        <p style="color: #ecd5aa; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 1px; font-family: 'Arial', sans-serif;">ANTICIPATE THE PAST</p>
      </div>
      <div style="padding: 40px 30px; font-family: 'Arial', sans-serif;">
        <h2 style="color: #333; font-family: 'Georgia', serif; font-weight: normal; border-bottom: 1px solid #eee; padding-bottom: 10px;">Order Cancellation</h2>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">Dear Patron,</p>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">Your order has been successfully cancelled and any associated refunds have been initiated.</p>
        
        <div style="background-color: #f5f0e6; border-left: 4px solid #8B4513; padding: 20px; margin: 25px 0;">
          <h3 style="margin-top: 0; color: #8B4513; font-family: 'Georgia', serif; font-weight: normal;">Cancelled Order #${orderId}</h3>
          <p style="margin: 0; color: #555; font-size: 14px;">If you have any questions about this cancellation, please contact our support team.</p>
        </div>
        
        <h3 style="color: #333; font-family: 'Georgia', serif; margin-top: 30px;">Relinquished Artifacts</h3>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
          <thead>
            <tr style="background-color: #f5f0e6;">
              <th style="padding: 12px 15px; text-align: left; color: #666; font-weight: normal; border-bottom: 2px solid #ddd;">Artifact</th>
              <th style="padding: 12px 15px; text-align: center; color: #666; font-weight: normal; border-bottom: 2px solid #ddd;">Qty</th>
              <th style="padding: 12px 15px; text-align: right; color: #666; font-weight: normal; border-bottom: 2px solid #ddd;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsList}
          </tbody>
        </table>
        
        <p style="color: #666; line-height: 1.6; font-size: 15px; margin-top: 30px;">These historical artifacts will be returned to our vault. We hope to curate for your collection another time.</p>
        <p style="color: #555; line-height: 1.6; font-size: 15px; margin-top: 20px;">Warm regards,<br/><strong style="color: #8B4513;">The Golden ERA Team</strong></p>
      </div>
      <div style="background-color: #f5f0e6; padding: 20px; text-align: center; border-top: 1px solid #eaddcf; font-family: 'Arial', sans-serif;">
        <p style="color: #888; font-size: 12px; margin: 0;">&copy; ${new Date().getFullYear()} Golden ERA Antiquities.</p>
      </div>
    </div>
  `;

  const text = `Order Cancellation #${orderId}\nItems: ${items
    .map((item) => `${item.name} (Qty: ${item.quantity})`)
    .join(', ')}`;

  return sendEmail({ to: email, subject, text, html });
}

async function sendCancellationNotificationToAdmin(
  adminEmail: string,
  userEmail: string,
  orderId: string,
  items: { name: string; quantity: number; price: number }[]
) {
  const subject = `GoldenEra - Order Cancellation Notification #${orderId}`;
  const itemsList = items
    .map(
      (item) => `
        <tr>
          <td style="padding: 12px 15px; border-bottom: 1px solid #eee; color: #333; font-weight: 500;">${item.name}</td>
          <td style="padding: 12px 15px; border-bottom: 1px solid #eee; color: #555; text-align: center;">${item.quantity}</td>
          <td style="padding: 12px 15px; border-bottom: 1px solid #eee; color: #555; text-align: right;">₹${(item.price * item.quantity).toLocaleString('en-IN')}</td>
        </tr>
      `
    )
    .join('');

  const html = `
    <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background-color: #fdfbf7; padding: 0; border-radius: 8px; overflow: hidden; border: 1px solid #eaddcf; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
      <div style="background-color: #8B4513; padding: 30px 20px; text-align: center; border-bottom: 3px solid #d4af37;">
        <img src="cid:glogo" alt="Golden ERA Logo" style="max-width: 80px; height: auto; display: block; margin: 0 auto 15px auto;" />
        <h1 style="color: #ffffff; margin: 0; font-family: 'Georgia', serif; font-weight: normal; letter-spacing: 2px;">Golden ERA</h1>
        <p style="color: #ecd5aa; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 1px; font-family: 'Arial', sans-serif;">ANTICIPATE THE PAST</p>
      </div>
      <div style="padding: 40px 30px; font-family: 'Arial', sans-serif;">
        <h2 style="color: #333; font-family: 'Georgia', serif; font-weight: normal; border-bottom: 1px solid #eee; padding-bottom: 10px;">Cancellation Alert</h2>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">System Administrator,</p>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">An order has been cancelled by a customer. Inventory requires adjustment.</p>
        
        <div style="background-color: #f5f0e6; border-left: 4px solid #d4af37; padding: 20px; margin: 25px 0;">
          <h3 style="margin-top: 0; color: #8B4513; font-family: 'Georgia', serif; font-weight: normal;">Cancelled Order #${orderId}</h3>
          <p style="margin: 0; color: #333; font-size: 14px;"><strong>Customer:</strong> ${userEmail}</p>
        </div>
        
        <h3 style="color: #333; font-family: 'Georgia', serif; margin-top: 30px;">Artifacts Restocked</h3>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
          <thead>
            <tr style="background-color: #f5f0e6;">
              <th style="padding: 12px 15px; text-align: left; color: #666; font-weight: normal; border-bottom: 2px solid #ddd;">Artifact</th>
              <th style="padding: 12px 15px; text-align: center; color: #666; font-weight: normal; border-bottom: 2px solid #ddd;">Qty</th>
              <th style="padding: 12px 15px; text-align: right; color: #666; font-weight: normal; border-bottom: 2px solid #ddd;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsList}
          </tbody>
        </table>
        
        <p style="color: #666; line-height: 1.6; font-size: 15px; margin-top: 30px;">The automated vault systems process updates instantly.</p>
        <p style="color: #555; line-height: 1.6; font-size: 15px; margin-top: 20px;">System Auto-Generated,<br/><strong style="color: #8B4513;">Golden ERA Systems</strong></p>
      </div>
    </div>
  `;

  const text = `Order Cancellation Notification #${orderId}\nCustomer Email: ${userEmail}\nItems: ${items
    .map((item) => `${item.name} (Qty: ${item.quantity})`)
    .join(', ')}`;

  return sendEmail({ to: adminEmail, subject, text, html });
}