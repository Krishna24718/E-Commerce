import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    let orders;
    if (user.isAdmin) {
      // Admin gets all orders, populated with user names/emails
      orders = await Order.find({})
        .populate('user', 'name email')
        .sort({ createdAt: -1 });
    } else {
      // Customer gets only their own orders
      orders = await Order.find({ user: user.userId }).sort({ createdAt: -1 });
    }

    return NextResponse.json({ orders }, { status: 200 });
  } catch (error: any) {
    console.error('Fetch orders error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
