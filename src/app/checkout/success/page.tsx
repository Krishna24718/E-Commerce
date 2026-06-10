'use client';

import React, { Suspense, useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { CheckCircle2, ShoppingBag, Loader2, Sparkles, AlertTriangle } from 'lucide-react';

interface OrderItem {
  name: string;
  qty: number;
  price: number;
}

interface OrderDetail {
  _id: string;
  totalPrice: number;
  orderItems: OrderItem[];
  shippingAddress: {
    street: string;
    city: string;
    state: string;
  };
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const { clearCart } = useApp();

  const sessionId = searchParams.get('session_id') || '';
  const orderId = searchParams.get('order_id') || '';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<OrderDetail | null>(null);

  // Use a ref to prevent double API call in development React strict mode
  const verifiedRef = useRef(false);

  useEffect(() => {
    async function verifyPayment() {
      if (!sessionId || !orderId || verifiedRef.current) return;
      verifiedRef.current = true;
      setLoading(true);

      try {
        const res = await fetch('/api/checkout/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, orderId }),
        });

        const data = await res.json();
        if (res.ok) {
          setOrder(data.order);
          clearCart(); // Clear shopping cart
        } else {
          setError(data.message || 'Payment verification failed.');
        }
      } catch (err) {
        console.error(err);
        setError('Server connection error during payment verification.');
      } finally {
        setLoading(false);
      }
    }

    verifyPayment();
  }, [sessionId, orderId]);

  if (loading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-24 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-500 mb-4" />
        <h2 className="text-xl font-bold text-white">Verifying Transaction...</h2>
        <p className="text-xs text-zinc-550 mt-1">Please do not close this window or click refresh.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="glass-card flex flex-col items-center rounded-3xl p-8 border border-zinc-900">
          <AlertTriangle className="h-12 w-12 text-rose-500 mb-4" />
          <h2 className="text-xl font-bold text-white">Verification Failed</h2>
          <p className="text-sm text-zinc-500 mt-2">{error}</p>
          <Link
            href="/cart"
            className="mt-6 rounded-full bg-indigo-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Return to Cart
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="absolute top-1/2 left-1/2 -z-10 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/10 blur-[80px]"></div>

      <div className="glass rounded-3xl p-8 border border-zinc-850 shadow-2xl space-y-6">
        
        {/* Success Icon */}
        <div className="flex flex-col items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 mb-4 glow-indigo">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-black text-white">Payment Received!</h1>
          <p className="text-xs text-zinc-500 mt-1">Thank you for your purchase. Your order details are outlined below.</p>
        </div>

        {/* Order details display */}
        {order && (
          <div className="rounded-2xl border border-zinc-900 bg-zinc-900/40 p-5 text-left space-y-4 text-xs text-zinc-400">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-850">
              <span className="font-semibold text-zinc-450">Order ID:</span>
              <code className="text-indigo-400 font-mono select-all">{order._id}</code>
            </div>
            
            {/* Items */}
            <div>
              <p className="font-semibold text-zinc-350 mb-2">Items Purchased:</p>
              <ul className="space-y-1.5 list-disc list-inside">
                {order.orderItems.map((item, idx) => (
                  <li key={idx} className="truncate">
                    <span className="text-white font-medium">{item.name}</span> (x{item.qty}) - ${(item.price * item.qty).toFixed(2)}
                  </li>
                ))}
              </ul>
            </div>

            <hr className="border-zinc-850" />

            <div className="flex justify-between">
              <div>
                <p className="font-semibold text-zinc-350 mb-1">Delivered To:</p>
                <p className="text-zinc-500">{order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-zinc-350 mb-1">Total Paid:</p>
                <p className="text-lg font-black text-indigo-400">${order.totalPrice.toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/orders"
            className="flex-1 rounded-full bg-indigo-600 py-3.5 text-xs font-bold text-white transition-all hover:bg-indigo-700 glow-indigo"
          >
            View My Orders
          </Link>
          <Link
            href="/products"
            className="flex-1 rounded-full border border-zinc-850 bg-zinc-900/40 py-3.5 text-xs font-bold text-zinc-300 transition-all hover:bg-zinc-900 hover:text-white"
          >
            Continue Shopping
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-1 items-center justify-center min-h-[500px]">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
