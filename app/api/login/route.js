import { NextResponse } from 'next/server';
import { db } from '../../../lib/db/index';
import { users } from '../../../lib/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    // Find user
    let [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    // Auto-seed admin if it doesn't exist
    if (!user && email === 'admin@goldenera.org') {
      const [newAdmin] = await db
        .insert(users)
        .values({
          name: 'Admin',
          email: 'admin@goldenera.org',
          phone: '0000000000',
          address: 'Golden Era Headgear HQ',
          password: 'admin@goldenera.org',
        })
        .returning();
      user = newAdmin;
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

    return NextResponse.json(
      {
        message: 'Login successful. Redirecting to dashboard...',
        user: {
          id: String(user.id),
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
