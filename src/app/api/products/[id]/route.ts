import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product }, { status: 200 });
  } catch (error: any) {
    console.error('Fetch product detail error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(req);
    if (!user || !user.isAdmin) {
      return NextResponse.json({ message: 'Unauthorized, admin only' }, { status: 403 });
    }

    await dbConnect();
    const { id } = await params;
    const data = await req.json();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }

    // Update fields
    product.name = data.name ?? product.name;
    product.description = data.description ?? product.description;
    product.price = data.price ?? product.price;
    product.category = data.category ?? product.category;
    product.image = data.image ?? product.image;
    product.brand = data.brand ?? product.brand;
    product.countInStock = data.countInStock ?? product.countInStock;

    await product.save();

    return NextResponse.json({ message: 'Product updated successfully', product }, { status: 200 });
  } catch (error: any) {
    console.error('Update product error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(req);
    if (!user || !user.isAdmin) {
      return NextResponse.json({ message: 'Unauthorized, admin only' }, { status: 403 });
    }

    await dbConnect();
    const { id } = await params;

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Product deleted successfully' }, { status: 200 });
  } catch (error: any) {
    console.error('Delete product error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
