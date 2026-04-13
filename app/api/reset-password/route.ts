import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { otpStore } from '@/lib/otpStore';

export async function POST(request: NextRequest) {
    try {
        const { email, otp, newPassword } = await request.json();

        if (!email || !otp || !newPassword) {
            return NextResponse.json({ error: 'Email, OTP, and new password are required.' }, { status: 400 });
        }

        if (newPassword.length < 6) {
            return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
        }

        const key = email.toLowerCase().trim();
        const record = otpStore.get(key);

        if (!record) {
            return NextResponse.json({ error: 'OTP not found. Please request a new one.' }, { status: 400 });
        }

        if (Date.now() > record.expiresAt) {
            otpStore.delete(key);
            return NextResponse.json({ error: 'OTP has expired. Please request a new one.' }, { status: 400 });
        }

        if (record.otp !== otp.trim()) {
            return NextResponse.json({ error: 'Invalid OTP. Please check and try again.' }, { status: 400 });
        }

        // OTP valid — update password
        await connectToDatabase();
        const updatedUser = await User.findOneAndUpdate(
            { email: key },
            { $set: { password: newPassword } },
            { new: true }
        );

        if (!updatedUser) {
            return NextResponse.json({ error: 'User not found.' }, { status: 404 });
        }

        // Remove used OTP
        otpStore.delete(key);

        return NextResponse.json({ success: true, message: 'Password updated successfully.' });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error('Reset password error:', message);
        return NextResponse.json({ error: 'Failed to reset password. Please try again.' }, { status: 500 });
    }
}
