import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '../../../lib/mongodb';
import User from '../../../models/User';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    await connectToDatabase();

    // Check if user exists
    let user = await User.findOne({ email });

    // Auto-seed admin if it doesn't exist
    if (!user && email === 'admin@goldenera.org') {
      user = new User({
        name: 'Admin',
        email: 'admin@goldenera.org',
        phone: '0000000000',
        address: 'Golden Era Headgear HQ',
        password: 'admin@goldenera.org'
      });
      await user.save();
    }

    if (!user) {
      return NextResponse.json(
        { error: 'No account found with this email address' },
        { status: 400 }
      );
    }

    if (user.password !== password) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 400 }
      );
    }

    // If credentials are valid, return success with user data
    return NextResponse.json(
      {
        message: 'Login successful. Redirecting to dashboard...',
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address  // Add the address field
        }
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}