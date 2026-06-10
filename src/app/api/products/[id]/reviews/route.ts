import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { getUserFromRequest } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized, login required' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const { rating, comment, name } = await req.json();

    if (!rating || !comment || !name) {
      return NextResponse.json({ message: 'Rating, comment, and name are required' }, { status: 400 });
    }

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }

    // Check if review already exists for this user (using review name or we can store user ref in review if we want, but name check is simple and robust)
    const alreadyReviewed = product.reviews.find(
      (r) => r.name.toLowerCase() === name.toLowerCase()
    );

    if (alreadyReviewed) {
      return NextResponse.json({ message: 'Product already reviewed by this user' }, { status: 400 });
    }

    const review = {
      name,
      rating: Number(rating),
      comment,
      createdAt: new Date(),
    };

    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((acc, item) => item.rating + acc, 0) /
      product.reviews.length;

    await product.save();

    return NextResponse.json({ message: 'Review added successfully', product }, { status: 201 });
  } catch (error: any) {
    console.error('Add review error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
