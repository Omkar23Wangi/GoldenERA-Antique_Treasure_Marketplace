import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '../../../lib/mongodb';

export async function GET() {
  try {
    const mongoose = await connectToDatabase();
    if (!mongoose) {
      throw new Error('Failed to connect to database');
    }

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database not available');
    }

    const productsCollection = db.collection('products');

    // Get all products from database
    const products = await productsCollection.find({}).toArray();

    return NextResponse.json({
      success: true,
      count: products.length,
      products: products
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const mongoose = await connectToDatabase();
    if (!mongoose) {
      throw new Error('Failed to connect to database');
    }

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database not available');
    }

    const productsCollection = db.collection('products');

    const productData = await req.json();

    // Ensure 'id' exists in product data
    if (!productData.id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    // Use updateOne with upsert to prevent duplicates based on the 'id' field
    const result = await productsCollection.updateOne(
      { id: productData.id },
      { $set: productData },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      productId: productData.id,
      message: result.upsertedCount > 0 ? 'Product created successfully' : 'Product updated successfully'
    });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const mongoose = await connectToDatabase();
    if (!mongoose) {
      throw new Error('Failed to connect to database');
    }

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database not available');
    }

    const productsCollection = db.collection('products');

    const { id, ...updateData } = await req.json();

    const result = await productsCollection.updateOne(
      { id: id },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Product updated successfully'
    });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const mongoose = await connectToDatabase();
    if (!mongoose) {
      throw new Error('Failed to connect to database');
    }

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database not available');
    }

    const productsCollection = db.collection('products');

    const { id } = await req.json();

    const result = await productsCollection.deleteOne({ id: id });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}
