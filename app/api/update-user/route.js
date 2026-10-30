import { NextResponse } from 'next/server';
import { db } from '../../../lib/db/index';
import { users } from '../../../lib/db/schema';
import { eq } from 'drizzle-orm';
import { sql } from 'drizzle-orm';

// POST /api/update-user
// Updates user profile fields like address
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, phone, address } = body || {};

    if (!userId) {
      return NextResponse.json({ error: 'Missing required field: userId' }, { status: 400 });
    }

    const updateData = {};
    if (name) updateData.name = name.trim();
    if (phone) updateData.phone = phone.trim();
    if (address) updateData.address = address.trim();
    updateData.updatedAt = new Date();

    if (Object.keys(updateData).length === 1) {
      // only updatedAt — no real fields to update
      return NextResponse.json({ error: 'No fields provided for update' }, { status: 400 });
    }

    const [updated] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, parseInt(userId, 10)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: 'User address updated successfully',
        user: {
          id: String(updated.id),
          name: updated.name,
          email: updated.email,
          address: updated.address,
          phone: updated.phone,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      {
        error: 'Failed to update user',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// GET /api/update-user?userId=...
// Fetches user data from database
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, parseInt(userId, 10)))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(
      {
        user: {
          id: String(user.id),
          name: user.name,
          email: user.email,
          address: user.address,
          phone: user.phone,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch user',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
