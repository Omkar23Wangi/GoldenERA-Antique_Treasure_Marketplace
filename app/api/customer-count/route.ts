import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '../../../lib/mongodb';
import User from '../../../models/User';

export async function GET(request: NextRequest) {
  try {

    // Connect to database
    await connectToDatabase();

    // Count all users
    const customerCount = await User.countDocuments();


    return NextResponse.json(
      {
        message: 'Customer count fetched successfully',
        customerCount: customerCount
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Customer count API: Error fetching customer count:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch customer count',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}