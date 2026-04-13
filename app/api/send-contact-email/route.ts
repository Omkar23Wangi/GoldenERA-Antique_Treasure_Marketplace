import { NextRequest, NextResponse } from 'next/server';
export const runtime = 'nodejs';
import { sendContactEmail } from '../../../lib/email';

export async function POST(request: NextRequest) {
    try {
        const { name, email, subject, message } = await request.json();

        // Validate input
        if (!name || !email || !subject || !message) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Send contact email
        const result = await sendContactEmail(name, email, subject, message);

        if (result && (result as any).error) {
            return NextResponse.json(
                { error: 'Failed to send contact email', details: (result as any).error },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { message: 'Your inquiry has been sent successfully' },
            { status: 200 }
        );
    } catch (error) {
        console.error('Error in send-contact-email API:', error);
        return NextResponse.json(
            {
                error: 'An internal error occurred while sending your message',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
