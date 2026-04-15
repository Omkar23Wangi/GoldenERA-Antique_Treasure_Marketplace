import nodemailer from 'nodemailer';
import path from 'path';

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendEmail(options: EmailOptions) {
  // Determine if we have SMTP configuration
  const hasSmtpConfig = Boolean(
    process.env.EMAIL_HOST && process.env.EMAIL_PORT && process.env.EMAIL_USER && process.env.EMAIL_PASS
  );

  let transporter: nodemailer.Transporter;

  if (!hasSmtpConfig) {
    // Fall back to JSON transport so email sending never blocks order placement
    console.warn('Missing email configuration env vars; using JSON transport fallback (no real email sent).');
    transporter = nodemailer.createTransport({ jsonTransport: true });
  } else {
    // Gmail-specific configuration
    const isGmail = (process.env.EMAIL_HOST || '').includes('gmail.com');

    const transporterConfig: any = {
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT as string),
      secure: false, // true for 587, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      ...(isGmail && {
        service: 'gmail',
        tls: {
          rejectUnauthorized: false
        }
      })
    };

    transporter = nodemailer.createTransport(transporterConfig);

    // Verify connection configuration (skip for JSON transport)
    try {
      await transporter.verify();
    } catch (error) {
      console.error('Email server verification failed:', error);
      // Do not throw here; but we will check later
      // For critical emails (OTP), we might want to know if this failed
    }
  }

  const fromName = "Golden ERA";
  const fromEmail = process.env.EMAIL_USER || 'no-reply@goldenera.local';

  const mailOptions = {
    from: process.env.EMAIL_FROM ? `"${process.env.EMAIL_FROM}" <${fromEmail}>` : `"${fromName}" <${fromEmail}>`,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
    attachments: [
      {
        filename: 'glogo.png',
        path: path.join(process.cwd(), 'public', 'glogo.png'),
        cid: 'glogo' // Access image within HTML as <img src="cid:glogo" />
      }
    ]
  };


  try {
    const info = await transporter.sendMail(mailOptions);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    // Do not throw; allow the app to continue and report failure gracefully
    return { error: error instanceof Error ? error.message : 'Unknown error' } as any;
  }
}

export async function sendOTPEmail(email: string, otp: string) {
  const subject = 'Your Golden ERA Verification OTP';
  const text = `Your OTP for Golden ERA registration is: ${otp}`;
  const html = `
    <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background-color: #fdfbf7; padding: 0; border-radius: 8px; overflow: hidden; border: 1px solid #eaddcf; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
      <div style="background-color: #8B4513; padding: 30px 20px; text-align: center; border-bottom: 3px solid #d4af37;">
        <img src="cid:glogo" alt="Golden ERA Logo" style="max-width: 80px; height: auto; display: block; margin: 0 auto 15px auto;" />
        <h1 style="color: #ffffff; margin: 0; font-family: 'Georgia', serif; font-weight: normal; letter-spacing: 2px;">Golden ERA</h1>
        <p style="color: #ecd5aa; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 1px; font-family: 'Arial', sans-serif;">ANTICIPATE THE PAST</p>
      </div>
      <div style="padding: 40px 30px; font-family: 'Arial', sans-serif;">
        <h2 style="color: #333; font-family: 'Georgia', serif; font-weight: normal; border-bottom: 1px solid #eee; padding-bottom: 10px;">Verification Required</h2>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">Dear Patron,</p>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">To proceed with your secure Golden ERA registration, please use the following One-Time Password (OTP):</p>
        <div style="background-color: #f5f0e6; border: 1px solid #d4af37; border-radius: 6px; padding: 25px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #8B4513; margin: 30px 0;">
          ${otp}
        </div>
        <p style="color: #666; font-size: 14px;">This secure code is valid for <strong>5 minutes</strong>.</p>
        <p style="color: #888; font-size: 12px; margin-top: 30px;">If you did not request this verification, please disregard this email.</p>
      </div>
      <div style="background-color: #f5f0e6; padding: 20px; text-align: center; border-top: 1px solid #eaddcf; font-family: 'Arial', sans-serif;">
        <p style="color: #888; font-size: 12px; margin: 0;">&copy; ${new Date().getFullYear()} Golden ERA Antiquities. Preserving history since 1992.</p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}

export async function sendOrderConfirmationEmail(
  email: string,
  orderId: string,
  totalAmount: number,
  items: { name: string; quantity: number; price: number }[],
  deliveryDate?: string,
  paymentMethod?: string
) {
  const subject = `Your Golden ERA Order Confirmation - #${orderId}`;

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

  // Calculate delivery date (1 month from today) if not provided
  const estimatedDelivery = deliveryDate
    ? new Date(deliveryDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date(new Date().setMonth(new Date().getMonth() + 1)).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

  const paymentMethodText = paymentMethod === 'cod'
    ? 'Cash on Delivery'
    : paymentMethod === 'Card'
      ? 'Credit/Debit Card'
      : paymentMethod === 'Razorpay'
        ? 'Online Payment'
        : paymentMethod || 'Not specified';

  const html = `
    <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background-color: #fdfbf7; padding: 0; border-radius: 8px; overflow: hidden; border: 1px solid #eaddcf; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
      <div style="background-color: #8B4513; padding: 30px 20px; text-align: center; border-bottom: 3px solid #d4af37;">
        <img src="cid:glogo" alt="Golden ERA Logo" style="max-width: 80px; height: auto; display: block; margin: 0 auto 15px auto;" />
        <h1 style="color: #ffffff; margin: 0; font-family: 'Georgia', serif; font-weight: normal; letter-spacing: 2px;">Golden ERA</h1>
        <p style="color: #ecd5aa; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 1px; font-family: 'Arial', sans-serif;">ANTICIPATE THE PAST</p>
      </div>
      <div style="padding: 40px 30px; font-family: 'Arial', sans-serif;">
        <h2 style="color: #333; font-family: 'Georgia', serif; font-weight: normal; border-bottom: 1px solid #eee; padding-bottom: 10px;">Order Confirmation</h2>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">Dear Valued Patron,</p>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">Thank you for your esteemed purchase. We are honored to curate these historical artifacts for your collection.</p>
        
        <div style="background-color: #f5f0e6; border-left: 4px solid #d4af37; padding: 20px; margin: 25px 0;">
          <h3 style="margin-top: 0; color: #8B4513; font-family: 'Georgia', serif;">Order #${orderId}</h3>
          <table style="width: 100%; font-size: 14px;">
            <tr><td style="padding: 4px 0; color: #666;">Total Amount:</td><td style="padding: 4px 0; color: #333; font-weight: bold; text-align: right;">₹${totalAmount.toLocaleString('en-IN')}</td></tr>
            <tr><td style="padding: 4px 0; color: #666;">Payment Method:</td><td style="padding: 4px 0; color: #333; text-align: right;">${paymentMethodText}</td></tr>
            <tr><td style="padding: 4px 0; color: #666;">Est. Delivery:</td><td style="padding: 4px 0; color: #333; text-align: right;">${estimatedDelivery}</td></tr>
          </table>
        </div>
        
        <h3 style="color: #333; font-family: 'Georgia', serif; margin-top: 30px;">Acquired Artifacts</h3>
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
        
        <p style="color: #666; line-height: 1.6; font-size: 15px; margin-top: 30px;">Your order will be carefully packaged and expedited. If you have any inquiries, our curators are standing by.</p>
        <p style="color: #555; line-height: 1.6; font-size: 15px; margin-top: 20px;">Warm regards,<br/><strong style="color: #8B4513;">The Golden ERA Team</strong></p>
      </div>
      <div style="background-color: #f5f0e6; padding: 20px; text-align: center; border-top: 1px solid #eaddcf; font-family: 'Arial', sans-serif;">
        <p style="color: #888; font-size: 12px; margin: 0;">&copy; ${new Date().getFullYear()} Golden ERA Antiquities. All rights reserved.</p>
      </div>
    </div>
  `;

  const text = `Order Confirmation #${orderId}\nTotal Amount: ₹${totalAmount.toLocaleString('en-IN')}\nEstimated Delivery: ${estimatedDelivery}\nPayment Method: ${paymentMethodText}\nItems: ${items.map((item) => `${item.name} (Qty: ${item.quantity})`).join(', ')}`;

  return sendEmail({ to: email, subject, text, html });
}

export async function sendOrderStatusUpdateEmail(
  email: string,
  orderId: string,
  status: string,
  orderDetails: { name: string; quantity: number; price: number }[]
) {
  const statusText = getStatusText(status);
  const subject = `Order Update #${orderId} - Golden ERA`;

  const itemsList = orderDetails
    .map(
      (item) => `
        <tr>
          <td style="padding: 10px 15px; border-bottom: 1px solid #eee; color: #333;">${item.name}</td>
          <td style="padding: 10px 15px; border-bottom: 1px solid #eee; color: #555; text-align: right;">Qty: ${item.quantity}</td>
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
        <h2 style="color: #333; font-family: 'Georgia', serif; font-weight: normal; border-bottom: 1px solid #eee; padding-bottom: 10px;">Order Status Update</h2>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">Dear Patron,</p>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">We are writing to update you on the status of your artifact collection.</p>
        
        <div style="background-color: #f5f0e6; border: 1px solid #d4af37; text-align: center; padding: 25px; margin: 30px 0; border-radius: 6px;">
          <h3 style="margin-top: 0; margin-bottom: 10px; color: #888; font-family: 'Georgia', serif; font-weight: normal; font-size: 16px;">Order #${orderId}</h3>
          <p style="margin: 0; color: #8B4513; font-size: 24px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase;">${statusText}</p>
        </div>
        
        <h3 style="color: #333; font-family: 'Georgia', serif; margin-top: 30px;">Artifacts Included</h3>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; background-color: #fff; border: 1px solid #eee;">
          <tbody>
            ${itemsList}
          </tbody>
        </table>
        
        <p style="color: #555; line-height: 1.6; font-size: 15px; margin-top: 30px;">We thank you for entrusting Golden ERA with your historical acquisitions.</p>
      </div>
      <div style="background-color: #f5f0e6; padding: 20px; text-align: center; border-top: 1px solid #eaddcf; font-family: 'Arial', sans-serif;">
        <p style="color: #888; font-size: 12px; margin: 0;">&copy; ${new Date().getFullYear()} Golden ERA Antiquities.</p>
      </div>
    </div>
  `;

  const text = `Order Status Update #${orderId}\nNew Status: ${statusText}\nItems: ${orderDetails.map((item) => `${item.name} (Qty: ${item.quantity})`).join(', ')}`;

  return sendEmail({ to: email, subject, text, html });
}

export async function sendContactEmail(name: string, email: string, subject: string, message: string) {
  const adminSubject = `New Contact Inquiry: ${subject} - from ${name}`;

  const html = `
    <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background-color: #fdfbf7; padding: 0; border-radius: 8px; overflow: hidden; border: 1px solid #eaddcf; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
      <div style="background-color: #8B4513; padding: 30px 20px; text-align: center; border-bottom: 3px solid #d4af37;">
        <img src="cid:glogo" alt="Golden ERA Logo" style="max-width: 80px; height: auto; display: block; margin: 0 auto 15px auto;" />
        <h1 style="color: #ffffff; margin: 0; font-family: 'Georgia', serif; font-weight: normal; letter-spacing: 2px;">Golden ERA</h1>
        <p style="color: #ecd5aa; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 1px; font-family: 'Arial', sans-serif;">ANTICIPATE THE PAST</p>
      </div>
      <div style="padding: 40px 30px; font-family: 'Arial', sans-serif;">
        <h2 style="color: #333; font-family: 'Georgia', serif; font-weight: normal; border-bottom: 1px solid #eee; padding-bottom: 10px;">New Contact Inquiry</h2>
        <p style="color: #555; line-height: 1.6; font-size: 16px;">You have received a new message from the contact form:</p>
        
        <div style="background-color: #f5f0e6; border-left: 4px solid #d4af37; padding: 20px; margin: 25px 0;">
          <p style="margin: 0 0 10px 0; color: #333;"><strong>Name:</strong> ${name}</p>
          <p style="margin: 0 0 10px 0; color: #333;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 0 0 10px 0; color: #333;"><strong>Subject:</strong> ${subject}</p>
          <p style="margin: 15px 0 0 0; color: #333; white-space: pre-wrap;"><strong>Message:</strong>\n${message}</p>
        </div>
        
        <p style="color: #666; font-size: 14px; margin-top: 30px;">This message was sent from the Golden ERA Contact Us page.</p>
      </div>
      <div style="background-color: #f5f0e6; padding: 20px; text-align: center; border-top: 1px solid #eaddcf; font-family: 'Arial', sans-serif;">
        <p style="color: #888; font-size: 12px; margin: 0;">&copy; ${new Date().getFullYear()} Golden ERA Administrative Portal.</p>
      </div>
    </div>
  `;

  const text = `New Contact Inquiry\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`;

  // Send to admin email
  const adminEmail = process.env.ADMIN_EMAIL || 'wangiomkar2331@gmail.com';

  return sendEmail({ to: adminEmail, subject: adminSubject, text, html });
}

function getStatusText(status: string): string {
  switch (status) {
    case 'pending': return 'Pending';
    case 'confirmed': return 'Confirmed';
    case 'shipped': return 'Shipped';
    case 'delivered': return 'Delivered';
    case 'cancelled': return 'Cancelled';
    default: return status;
  }
}
