import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);

    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const minPrice = Number(searchParams.get('minPrice')) || 0;
    const maxPrice = Number(searchParams.get('maxPrice')) || Infinity;
    const rating = Number(searchParams.get('rating')) || 0;
    const sort = searchParams.get('sort') || 'newest';

    // Build query
    const query: any = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (minPrice > 0 || maxPrice < Infinity) {
      query.price = {};
      if (minPrice > 0) query.price.$gte = minPrice;
      if (maxPrice < Infinity) query.price.$lte = maxPrice;
    }

    if (rating > 0) {
      query.rating = { $gte: rating };
    }

    // Sorting options
    let sortOptions: any = { createdAt: -1 }; // newest
    if (sort === 'priceAsc') sortOptions = { price: 1 };
    else if (sort === 'priceDesc') sortOptions = { price: -1 };
    else if (sort === 'ratingDesc') sortOptions = { rating: -1 };

    const products = await Product.find(query).sort(sortOptions);
    const categories = await Product.distinct('category');

    return NextResponse.json({ products, categories }, { status: 200 });
  } catch (error: any) {
    console.error('Fetch products error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user || !user.isAdmin) {
      return NextResponse.json({ message: 'Unauthorized, admin only' }, { status: 403 });
    }

    await dbConnect();
    const data = await req.json();

    const { name, description, price, category, image, brand, countInStock } = data;

    if (!name || !description || price === undefined || !category || !image || !brand || countInStock === undefined) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      image,
      brand,
      countInStock,
      rating: 0,
      numReviews: 0,
      reviews: [],
    });

    return NextResponse.json({ message: 'Product created successfully', product }, { status: 201 });
  } catch (error: any) {
    console.error('Create product error:', error);
    return NextResponse.json({ message: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
