import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { getUnreadOrderCount, markOrdersAsRead } from '../../../lib/orderService';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
        return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 });
    }

    try {
        const unreadCount = await getUnreadOrderCount(userId);
        return NextResponse.json({ success: true, count: unreadCount });
    } catch (error) {
        console.error('Error in GET /api/notifications:', error);
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { userId } = await request.json();

        if (!userId) {
            return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 });
        }

        await markOrdersAsRead(userId);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error in POST /api/notifications:', error);
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
    }
}
