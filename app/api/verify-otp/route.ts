import { NextRequest, NextResponse } from 'next/server';
import { getOtpRecord, isOtpExpired, removeOtp } from '../../../lib/otpStore';

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json();
    
    if (!email || !otp) {
      return NextResponse.json(
        { error: 'Email and OTP are required' },
        { status: 400 }
      );
    }
    
    // Get OTP record
    const otpRecord = getOtpRecord(email);
    
    if (!otpRecord) {
      return NextResponse.json(
        { error: 'No OTP found for this email. Please request a new OTP.' },
        { status: 400 }
      );
    }
    
    // Check if OTP is expired
    if (isOtpExpired(otpRecord)) {
      removeOtp(email); // Clean up expired OTP
      return NextResponse.json(
        { error: 'OTP has expired. Please request a new OTP.' },
        { status: 400 }
      );
    }
    
    // Verify OTP
    if (otpRecord.otp !== otp) {
      return NextResponse.json(
        { error: 'Invalid OTP. Please try again.' },
        { status: 400 }
      );
    }
    
    // OTP is valid, remove it from store
    removeOtp(email);
    
    // Store verified email in localStorage (handled on frontend)
    return NextResponse.json({
      success: true,
      message: 'OTP verified successfully'
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to verify OTP',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}