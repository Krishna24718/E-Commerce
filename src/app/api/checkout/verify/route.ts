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
    const { sessionId, orderId } = await req.json();

    if (!sessionId || !orderId) {
      return NextResponse.json({ message: 'Session ID and Order ID are required' }, { status: 400 });
    }

    // Retrieve order
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ message: 'Order not found' }, { status: 404 });
    }

    // Check if order is already paid
    if (order.isPaid) {
      return NextResponse.json({ message: 'Order is already marked as paid', order }, { status: 200 });
    }

    // Retrieve Stripe Session
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (!session) {
      return NextResponse.json({ message: 'Stripe session not found' }, { status: 404 });
    }

    // Verify payment is successful and matches the order ID
    if (session.payment_status === 'paid' && session.metadata?.orderId === orderId) {
      // Mark as paid
      order.isPaid = true;
      order.paidAt = new Date();
      order.paymentResult = {
        id: session.payment_intent as string || session.id,
        status: session.payment_status,
        email_address: session.customer_details?.email || user.email,
      };

      await order.save();

      // Deduct stock inventory
      for (const item of order.orderItems) {
        const product = await Product.findById(item.product);
        if (product) {
          product.countInStock = Math.max(0, product.countInStock - item.qty);
          await product.save();
        }
      }

      return NextResponse.json({ message: 'Order paid and stock updated', order }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Session has not been paid yet' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('Order verification error:', error);
    return NextResponse.json({ message: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
