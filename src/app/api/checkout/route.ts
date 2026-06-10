import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { getUserFromRequest } from '@/lib/auth';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');

export async function POST(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { cartItems, shippingAddress } = await req.json();

    if (!cartItems || cartItems.length === 0 || !shippingAddress) {
      return NextResponse.json({ message: 'Missing cart items or shipping address' }, { status: 400 });
    }

    // Validate prices and items from DB
    const validatedItems = [];
    let itemsPrice = 0;

    for (const item of cartItems) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        return NextResponse.json({ message: `Product ${item.name} not found` }, { status: 404 });
      }

      if (dbProduct.countInStock < item.qty) {
        return NextResponse.json({ message: `Insufficient stock for product ${item.name}` }, { status: 400 });
      }

      const price = dbProduct.price;
      validatedItems.push({
        product: dbProduct._id,
        name: dbProduct.name,
        qty: item.qty,
        image: dbProduct.image,
        price,
      });

      itemsPrice += price * item.qty;
    }

    // Shipping fee rule: $10 shipping, free over $100
    const shippingPrice = itemsPrice > 100 ? 0 : 10;
    // Tax rate: 8%
    const taxPrice = Number((itemsPrice * 0.08).toFixed(2));
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    // Create unpaid order in database
    const order = await Order.create({
      user: user.userId,
      orderItems: validatedItems,
      shippingAddress,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      isPaid: false,
      isDelivered: false,
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Construct line items for Stripe Checkout
    const lineItems = validatedItems.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.name,
          images: [item.image],
        },
        unit_amount: Math.round(item.price * 100), // Stripe expects cents
      },
      quantity: item.qty,
    }));

    // Add shipping cost as a line item if applicable
    if (shippingPrice > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Shipping Fee',
            images: [],
          },
          unit_amount: Math.round(shippingPrice * 100),
        },
        quantity: 1,
      });
    }

    // Add tax cost as a line item if applicable
    if (taxPrice > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Estimated Tax (8%)',
            images: [],
          },
          unit_amount: Math.round(taxPrice * 100),
        },
        quantity: 1,
      });
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order_id=${order._id}`,
      cancel_url: `${appUrl}/checkout/cancel?order_id=${order._id}`,
      metadata: {
        orderId: order._id.toString(),
        userId: user.userId,
      },
    });

    return NextResponse.json({ id: session.id, url: session.url, orderId: order._id }, { status: 200 });
  } catch (error: any) {
    console.error('Stripe session creation error:', error);
    return NextResponse.json({ message: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
