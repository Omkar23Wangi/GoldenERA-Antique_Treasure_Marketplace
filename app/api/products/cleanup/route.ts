import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';

export async function GET() {
    try {
        const mongoose = await connectToDatabase();
        if (!mongoose) throw new Error('Failed to connect to database');

        const db = mongoose.connection.db;
        if (!db) throw new Error('Database not available');

        const productsCollection = db.collection('products');

        // Find all products
        const allProducts = await productsCollection.find({}).toArray();
        const seenIds = new Set();
        const duplicates = [];

        for (const product of allProducts) {
            if (seenIds.has(product.id)) {
                duplicates.push(product._id);
            } else {
                seenIds.add(product.id);
            }
        }

        let removedCount = 0;
        if (duplicates.length > 0) {
            const result = await productsCollection.deleteMany({
                _id: { $in: duplicates }
            });
            removedCount = result.deletedCount;
        }

        return NextResponse.json({
            success: true,
            message: `Cleanup completed. Found ${allProducts.length} total items.`,
            removed: removedCount,
            remaining: allProducts.length - removedCount
        });
    } catch (error) {
        console.error('Cleanup error:', error);
        return NextResponse.json(
            { success: false, error: 'Cleanup failed' },
            { status: 500 }
        );
    }
}
