import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import User from '@/models/User';
import { hashPassword } from '@/lib/auth';

const productsData = [
  {
    name: 'Quantum Glide Headset',
    description: 'Immerse yourself in acoustic perfection. Featuring active hybrid noise-cancellation, dynamic 40mm drivers, and 45-hour wireless battery life with premium memory foam ear cushions.',
    price: 199.99,
    category: 'Electronics',
    brand: 'Antigravity Tech',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    countInStock: 15,
    rating: 4.8,
    numReviews: 4,
    reviews: [
      { name: 'Sarah Connor', rating: 5, comment: 'Phenomenal audio fidelity and extremely comfortable!' },
      { name: 'John Doe', rating: 4, comment: 'Great noise cancellation. Battery life is amazing.' },
      { name: 'Alice Smith', rating: 5, comment: 'Best headphones I have ever owned, period.' },
      { name: 'Bob Vance', rating: 5, comment: 'Pure luxury sound.' },
    ],
  },
  {
    name: 'Chrono Classic Horizon',
    description: 'A masterpiece of classic watchmaking combined with contemporary minimalist design. Surgical-grade stainless steel case, genuine Italian leather band, and scratch-resistant sapphire crystal.',
    price: 249.00,
    category: 'Accessories',
    brand: 'Horology',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    countInStock: 8,
    rating: 4.5,
    numReviews: 2,
    reviews: [
      { name: 'Arthur Pendragon', rating: 4, comment: 'A elegant timepiece. Gets a lot of compliments.' },
      { name: 'Gwen Stacy', rating: 5, comment: 'Beautiful clean face, leather feels premium.' },
    ],
  },
  {
    name: 'Aero Peak Explorer Backpack',
    description: 'Engineered for the modern commuter and weekend adventurer. Water-resistant ballistic nylon, dedicated padded 16-inch laptop pocket, ergonomic chest harness, and 30L capacity.',
    price: 89.95,
    category: 'Gear',
    brand: 'Outdoors',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    countInStock: 25,
    rating: 4.2,
    numReviews: 3,
    reviews: [
      { name: 'Nathan Drake', rating: 5, comment: 'Extremely durable. Survived multiple outdoor expeditions.' },
      { name: 'Lara Croft', rating: 4, comment: 'Spacious and weatherproof. Ideal gear storage.' },
      { name: 'Sam Fisher', rating: 3, comment: 'Decent, but needs more internal zippered pockets.' },
    ],
  },
  {
    name: 'Nebula Smart Projector',
    description: 'Transform any wall into a 150-inch cinematic experience. 4K HDR support, 1200 ANSI Lumens, built-in dual Dolby Atmos speakers, and Android TV app support for direct streaming.',
    price: 499.00,
    category: 'Electronics',
    brand: 'Stellar',
    image: 'https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=800&q=80',
    countInStock: 5,
    rating: 4.9,
    numReviews: 2,
    reviews: [
      { name: 'Tony Stark', rating: 5, comment: 'Mind-blowing picture quality even with lights on.' },
      { name: 'Bruce Banner', rating: 5, comment: 'Perfect for late night movie screening. Very quiet fans.' },
    ],
  },
  {
    name: 'Luna Fleece Hoodie',
    description: 'Premium heavyweight cotton blend fleece designed for a relaxed, modern silhouette. Pigment-dyed for a washed look, double-lined hood, and seamless front pouch.',
    price: 59.99,
    category: 'Apparel',
    brand: 'Minimalist',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    countInStock: 40,
    rating: 4.6,
    numReviews: 3,
    reviews: [
      { name: 'Peter Parker', rating: 5, comment: 'So warm and cozy. Fits perfectly.' },
      { name: 'Mary Jane', rating: 5, comment: 'Material feels thick and luxurious. Love the wash.' },
      { name: 'Harry Osborn', rating: 4, comment: 'Very soft. Good streetwear aesthetic.' },
    ],
  },
  {
    name: 'Vortex Precision Mouse',
    description: 'Designed for high productivity and competitive gaming. 26K DPI optical sensor, custom programmable macros, dual-mode scrolling, and lag-free wireless charging support.',
    price: 79.99,
    category: 'Electronics',
    brand: 'Antigravity Tech',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
    countInStock: 30,
    rating: 4.4,
    numReviews: 2,
    reviews: [
      { name: 'Linus T', rating: 4, comment: 'Ergonomic shape. Sensor is top notch.' },
      { name: 'Marques B', rating: 5, comment: 'Battery lasts for weeks. Clean charging dock.' },
    ],
  },
  {
    name: 'Zenith Leather Wallet',
    description: 'Sleek, RFID-blocking bifold wallet crafted from full-grain vegetable-tanned leather. Holds up to 10 cards and cash without bloating your pockets.',
    price: 45.00,
    category: 'Accessories',
    brand: 'Minimalist',
    image: 'https://images.unsplash.com/photo-1627124765138-b6b7f701c0a5?auto=format&fit=crop&w=800&q=80',
    countInStock: 20,
    rating: 4.7,
    numReviews: 1,
    reviews: [
      { name: 'Steve Rogers', rating: 5, comment: 'Compact and looks beautiful as it ages.' },
    ],
  },
];

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    // 1. Seed Products
    await Product.deleteMany({});
    const createdProducts = await Product.insertMany(productsData);

    // 2. Seed Admin User
    await User.deleteMany({});
    const passwordHash = await hashPassword('admin123');
    const adminUser = await User.create({
      name: 'Krishna Mullappilly Unnikrishnan',
      email: 'admin@ecommerce.com',
      passwordHash,
      isAdmin: true,
    });

    // Seed Normal Customer User
    const customerPasswordHash = await hashPassword('customer123');
    const customerUser = await User.create({
      name: 'John Doe',
      email: 'customer@ecommerce.com',
      passwordHash: customerPasswordHash,
      isAdmin: false,
    });

    return NextResponse.json(
      {
        message: 'Database seeded successfully',
        adminUser: {
          name: adminUser.name,
          email: adminUser.email,
          password: 'admin123',
        },
        customerUser: {
          name: customerUser.name,
          email: customerUser.email,
          password: 'customer123',
        },
        productsCount: createdProducts.length,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Seeding error:', error);
    return NextResponse.json({ message: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
