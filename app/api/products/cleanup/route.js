import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db/index';
import { products } from '../../../../lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    // Fetch all products and detect duplicates by productId
    const allProducts = await db.select().from(products);

    const seenIds = new Set();
    const duplicateIds = [];

    for (const product of allProducts) {
      if (seenIds.has(product.productId)) {
        duplicateIds.push(product.id);
      } else {
        seenIds.add(product.productId);
      }
    }

    let removedCount = 0;
    if (duplicateIds.length > 0) {
      for (const dupId of duplicateIds) {
        const { rowCount } = await db
          .delete(products)
          .where(eq(products.id, dupId));
        removedCount += rowCount ?? 1;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Cleanup completed. Found ${allProducts.length} total items.`,
      removed: removedCount,
      remaining: allProducts.length - removedCount,
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    return NextResponse.json(
      { success: false, error: 'Cleanup failed' },
      { status: 500 }
    );
  }
}
