import { NextResponse } from 'next/server';
import { db } from '../../../lib/db/index';
import { products } from '../../../lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const allProducts = await db.select().from(products);
    const formattedProducts = allProducts.map((p) => ({
      ...p,
      id: p.productId || String(p.id),
      price: Number(p.price),
      discount: p.discount != null ? Number(p.discount) : null,
    }));
    return NextResponse.json({
      success: true,
      count: formattedProducts.length,
      products: formattedProducts,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const productData = await req.json();

    if (!productData.id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    // Upsert by productId (the string-based id field)
    const [result] = await db
      .insert(products)
      .values({
        productId: String(productData.id),
        name: productData.name,
        description: productData.description,
        image: productData.image,
        price: String(productData.price),
        discount: productData.discount != null ? String(productData.discount) : null,
        history: productData.history,
        ownedBy: productData.ownedBy,
        whenCreated: productData.whenCreated,
        era: productData.era,
        category: productData.category,
        material: productData.material,
        dimensions: productData.dimensions,
        condition: productData.condition,
        authenticity: productData.authenticity,
      })
      .onConflictDoUpdate({
        target: products.productId,
        set: {
          name: productData.name,
          description: productData.description,
          image: productData.image,
          price: String(productData.price),
          discount: productData.discount != null ? String(productData.discount) : null,
          history: productData.history,
          ownedBy: productData.ownedBy,
          whenCreated: productData.whenCreated,
          era: productData.era,
          category: productData.category,
          material: productData.material,
          dimensions: productData.dimensions,
          condition: productData.condition,
          authenticity: productData.authenticity,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({
      success: true,
      productId: productData.id,
      message: 'Product saved successfully',
    });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const { id, ...updateData } = await req.json();

    const setData = {};
    if (updateData.name) setData.name = updateData.name;
    if (updateData.description) setData.description = updateData.description;
    if (updateData.image) setData.image = updateData.image;
    if (updateData.price != null) setData.price = String(updateData.price);
    if (updateData.discount != null) setData.discount = String(updateData.discount);
    if (updateData.history) setData.history = updateData.history;
    if (updateData.ownedBy) setData.ownedBy = updateData.ownedBy;
    if (updateData.whenCreated) setData.whenCreated = updateData.whenCreated;
    if (updateData.era) setData.era = updateData.era;
    if (updateData.category) setData.category = updateData.category;
    if (updateData.material) setData.material = updateData.material;
    if (updateData.dimensions) setData.dimensions = updateData.dimensions;
    if (updateData.condition) setData.condition = updateData.condition;
    if (updateData.authenticity) setData.authenticity = updateData.authenticity;
    setData.updatedAt = new Date();

    const [updated] = await db
      .update(products)
      .set(setData)
      .where(eq(products.productId, String(id)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Product updated successfully' });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { id } = await req.json();

    const [deleted] = await db
      .delete(products)
      .where(eq(products.productId, String(id)))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
