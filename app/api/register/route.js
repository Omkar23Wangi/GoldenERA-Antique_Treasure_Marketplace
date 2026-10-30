import { NextResponse } from 'next/server';
import { db } from '../../../lib/db/index';
import { users } from '../../../lib/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request) {
  try {
    const { name, email, phone, address, password } = await request.json();

    // Check if user already exists
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Create new user
    const [newUser] = await db
      .insert(users)
      .values({ name, email, phone, address, password })
      .returning({ id: users.id });

    return NextResponse.json(
      {
        message: 'User registered successfully. Redirecting to dashboard...',
        userId: String(newUser.id),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
