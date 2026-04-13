import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(request: NextRequest) {
    try {
        const key_id = process.env.TEST_API_KEY;
        const key_secret = process.env.TEST_SECREAT_KEY;

        if (!key_id || !key_secret) {
            console.error('Missing Razorpay API keys. TEST_API_KEY:', !!key_id, 'TEST_SECREAT_KEY:', !!key_secret);
            return NextResponse.json({ error: 'Server configuration error: Missing API keys' }, { status: 500 });
        }

        const razorpay = new Razorpay({
            key_id,
            key_secret,
        });

        const { amount, currency = 'INR', receipt } = await request.json();

        if (!amount) {
            return NextResponse.json({ error: 'Amount is required' }, { status: 400 });
        }

        // Cap amount at 5,00,000 INR (50000000 paise) for Razorpay Test Mode
        const finalAmountPaise = Math.min(Math.round(amount * 100), 50000000);

        const options = {
            amount: finalAmountPaise,
            currency,
            receipt: receipt || `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);

        return NextResponse.json({
            id: order.id,
            amount: order.amount,
            currency: order.currency,
        });
    } catch (error: any) {
        console.error('Error creating Razorpay order:', error);
        return NextResponse.json(
            { error: 'Failed to create Razorpay order', details: error.message },
            { status: 500 }
        );
    }
}
