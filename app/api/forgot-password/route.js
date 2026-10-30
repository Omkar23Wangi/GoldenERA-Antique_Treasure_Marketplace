import { NextResponse } from 'next/server';
import { db } from '../../../lib/db/index';
import { users } from '../../../lib/db/schema';
import { eq } from 'drizzle-orm';
import { sendEmail } from '../../../lib/email';
import { otpStore } from '../../../lib/otpStore';

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase().trim()))
      .limit(1);

    if (!user) {
      // Return success anyway to avoid email enumeration
      return NextResponse.json({ success: true, message: 'If this email exists, an OTP has been sent.' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    otpStore.set(email.toLowerCase().trim(), { otp, expiresAt });

    // Send OTP email
    const emailResult = await sendEmail({
      to: email,
      subject: 'Golden ERA — Password Reset OTP',
      text: `Your OTP for password reset is: ${otp}. It expires in 10 minutes.`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: auto; padding: 32px; background: #fffbf0; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <img src="cid:glogo" alt="Golden ERA" style="height: 72px; width: auto;" />
          </div>
          <h2 style="color: #78350f; text-align: center; margin-bottom: 8px;">Password Reset</h2>
          <p style="color: #6b7280; text-align: center; margin-bottom: 32px;">
            Use the OTP below to reset your Golden ERA password. It expires in <strong>10 minutes</strong>.
          </p>
          <div style="background: #d97706; color: white; font-size: 36px; font-weight: bold; letter-spacing: 12px; text-align: center; padding: 20px; border-radius: 10px; margin-bottom: 32px;">
            ${otp}
          </div>
          <p style="color: #9ca3af; font-size: 12px; text-align: center;">
            If you didn't request a password reset, you can safely ignore this email.
          </p>
        </div>
      `,
    });

    if (emailResult && 'error' in emailResult) {
      return NextResponse.json({
        error: 'Failed to send OTP email. Please try again later.',
        details: emailResult.error,
      }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'OTP sent to your email.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Failed to send OTP. Please try again.' }, { status: 500 });
  }
}
