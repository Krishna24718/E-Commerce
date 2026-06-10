'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { ShoppingBag, ChevronDown, ChevronUp, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface OrderItem {
  product: string;
  name: string;
  qty: number;
  image: string;
  price: number;
}

interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface Order {
  _id: string;
  createdAt: string;
  totalPrice: number;
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  shippingAddress: ShippingAddress;
  orderItems: OrderItem[];
}

export default function OrdersPage() {
  const { user, loading: authLoading } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      fetchOrders();
    }
  }, [user]);

  const toggleExpand = (id: string) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  if (authLoading || (user && loading)) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[500px]">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="glass-card flex flex-col items-center justify-center rounded-3xl py-16 px-6 border border-zinc-900">
          <AlertCircle className="h-12 w-12 text-rose-500 mb-4" />
          <h2 className="text-2xl font-extrabold text-white">Access Denied</h2>
          <p className="text-sm text-zinc-550 mt-2 max-w-xs">
            Please log in to view your purchase history and order status.
          </p>
          <Link
            href="/login?redirect=/orders"
            className="mt-8 rounded-full bg-indigo-600 px-8 py-3 text-sm font-semibold text-white hover:bg-indigo-700 glow-indigo"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="glass-card flex flex-col items-center justify-center rounded-3xl py-16 px-6 border border-zinc-900">
          <ShoppingBag className="h-12 w-12 text-zinc-600 mb-4" />
          <h2 className="text-2xl font-extrabold text-white">No orders found</h2>
          <p className="text-sm text-zinc-550 mt-2 max-w-xs">
            You haven't placed any orders yet. Once you purchase products, they will appear here.
          </p>
          <Link
            href="/products"
            className="mt-8 rounded-full bg-indigo-600 px-8 py-3 text-sm font-semibold text-white hover:bg-indigo-700 glow-indigo"
          >
            Shop Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 text-left">
      <h1 className="text-3xl font-extrabold tracking-tight text-white mb-8">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => {
          const isExpanded = expandedOrder === order._id;
          return (
            <div
              key={order._id}
              className={`glass-card rounded-2xl border transition-all ${
                isExpanded ? 'border-indigo-500/30 bg-zinc-900/50' : 'border-zinc-900 bg-zinc-900/20'
              }`}
            >
              {/* Card Header (Summary row) */}
              <div
                onClick={() => toggleExpand(order._id)}
                className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between cursor-pointer select-none"
              >
                <div className="grid grid-cols-2 gap-4 sm:flex sm:items-center sm:gap-8">
                  <div>
                    <span className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">Order Placed</span>
                    <p className="text-xs text-zinc-300 font-semibold mt-1">
                      {new Date(order.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">Total Price</span>
                    <p className="text-xs text-white font-extrabold mt-1">
                      ${order.totalPrice.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">Order ID</span>
                    <p className="text-xs text-indigo-400 font-mono mt-1 max-w-[120px] truncate">
                      {order._id}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-zinc-900/80 pt-4 sm:border-none sm:pt-0">
                  {/* Status Pills */}
                  <div className="flex gap-2">
                    {order.isPaid ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-2xs font-semibold text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="h-3 w-3" />
                        Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-2xs font-semibold text-amber-400 border border-amber-500/20">
                        <Clock className="h-3 w-3" />
                        Unpaid
                      </span>
                    )}

                    {order.isDelivered ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-2xs font-semibold text-indigo-400 border border-indigo-500/20">
                        <CheckCircle2 className="h-3 w-3" />
                        Delivered
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800/80 px-2.5 py-0.5 text-2xs font-semibold text-zinc-500 border border-zinc-900">
                        <Clock className="h-3 w-3" />
                        Processing
                      </span>
                    )}
                  </div>

                  {/* Expand Icon */}
                  <button className="rounded-lg p-1.5 text-zinc-500 hover:text-white">
                    {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Expandable Details */}
              {isExpanded && (
                <div className="border-t border-zinc-900/80 p-6 space-y-6 bg-zinc-950/40">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    
                    {/* Shipping Address */}
                    <div className="text-sm">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Shipping Information</h4>
                      <p className="text-zinc-400">{order.shippingAddress.street}</p>
                      <p className="text-zinc-400">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                      <p className="text-zinc-550 mt-1">{order.shippingAddress.country}</p>
                    </div>

                    {/* Delivery / Payment Status details */}
                    <div className="text-sm space-y-2">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Transaction Details</h4>
                      <div className="flex gap-4">
                        <span className="text-zinc-500 w-24">Payment:</span>
                        <span className="text-zinc-300">
                          {order.isPaid
                            ? `Completed on ${new Date(order.paidAt!).toLocaleString()}`
                            : 'Awaiting Stripe transaction authorization'}
                        </span>
                      </div>
                      <div className="flex gap-4">
                        <span className="text-zinc-500 w-24">Shipping:</span>
                        <span className="text-zinc-300">
                          {order.isDelivered
                            ? `Dispatched on ${new Date(order.deliveredAt!).toLocaleString()}`
                            : 'Preparing item dispatch'}
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* Order Items list */}
                  <div className="border-t border-zinc-900 pt-4">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Items Details</h4>
                    <div className="divide-y divide-zinc-900">
                      {order.orderItems.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center py-3 first:pt-0 last:pb-0">
                          <div className="flex items-center gap-3">
                            <img src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover" />
                            <div>
                              <p className="text-xs font-bold text-white max-w-sm truncate">{item.name}</p>
                              <p className="text-[10px] text-zinc-500">${item.price.toFixed(2)} each</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold text-white">${(item.price * item.qty).toFixed(2)}</p>
                            <p className="text-[10px] text-zinc-500">Qty: {item.qty}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

            </div>
          );
        })}
      </div>
    </div>
  );
}
