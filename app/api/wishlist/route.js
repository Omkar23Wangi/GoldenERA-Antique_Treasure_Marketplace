import { NextResponse } from 'next/server';
import { db } from '../../../lib/db/index';
import { wishlists } from '../../../lib/db/schema';
import { and, eq } from 'drizzle-orm';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }
    const items = await db
      .select({ productId: wishlists.productId, createdAt: wishlists.createdAt })
      .from(wishlists)
      .where(eq(wishlists.userId, userId));
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    console.error('Wishlist GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, productId } = body || {};
    if (!userId || !productId) {
      return NextResponse.json({ error: 'Missing userId or productId' }, { status: 400 });
    }

    // Upsert: try insert, ignore conflict on (userId, productId)
    const [doc] = await db
      .insert(wishlists)
      .values({ userId, productId })
      .onConflictDoNothing()
      .returning();

    // If nothing returned (already existed) fetch the existing one
    const item = doc ?? (
      await db
        .select()
        .from(wishlists)
        .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)))
        .limit(1)
    )[0];

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Wishlist POST error:', error);
    return NextResponse.json({ error: 'Failed to add to wishlist' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { searchParams } = new URL(request.url);
    const userId = body.userId || searchParams.get('userId');
    const productId = body.productId || searchParams.get('productId');
    if (!userId || !productId) {
      return NextResponse.json({ error: 'Missing userId or productId' }, { status: 400 });
    }
    await db
      .delete(wishlists)
      .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)));
    return NextResponse.json({ message: 'Removed from wishlist' }, { status: 200 });
  } catch (error) {
    console.error('Wishlist DELETE error:', error);
    return NextResponse.json({ error: 'Failed to remove from wishlist' }, { status: 500 });
  }
}
