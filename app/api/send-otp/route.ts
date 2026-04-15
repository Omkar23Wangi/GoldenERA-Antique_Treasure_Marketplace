import { NextRequest, NextResponse } from 'next/server';
import { sendOTPEmail } from '../../../lib/email';
import { generateOTP } from '../../../lib/utils';
import { storeOtp } from '../../../lib/otpStore';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Generate OTP
    const otp = generateOTP();

    // Store OTP
    storeOtp(email, otp);

    // Send OTP email
    const emailResult = await sendOTPEmail(email, otp);

    if (emailResult && 'error' in emailResult) {
      return NextResponse.json({
        success: false,
        message: 'Failed to send OTP email',
        error: emailResult.error
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully'
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to send OTP',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}