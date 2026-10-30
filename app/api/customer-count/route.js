import { NextResponse } from 'next/server';
import { db } from '../../../lib/db/index';
import { users } from '../../../lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request) {
  try {
    const count = await db.$count(users);

    return NextResponse.json(
      {
        message: 'Customer count fetched successfully',
        customerCount: count,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Customer count API: Error fetching customer count:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch customer count',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
