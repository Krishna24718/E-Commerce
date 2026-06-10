'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { ArrowLeft, Loader2, CreditCard, ShieldCheck } from 'lucide-react';

export default function CheckoutPage() {
  const { cart, user, loading: authLoading } = useApp();
  const router = useRouter();

  // Redirect if cart is empty or auth check complete and no user
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login?redirect=/checkout');
      } else if (cart.length === 0) {
        router.push('/cart');
      }
    }
  }, [user, cart, authLoading, router]);

  // Form states
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');

  // Page states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const itemsPrice = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const itemsCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const shippingCost = itemsPrice > 100 ? 0 : 10;
  const taxPrice = Number((itemsPrice * 0.08).toFixed(2));
  const totalPrice = itemsPrice + shippingCost + taxPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!street || !city || !state || !postalCode || !country) {
      setError('Please fill in all shipping fields.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cartItems: cart,
          shippingAddress: {
            street,
            city,
            state,
            postalCode,
            country,
          },
        }),
      });

      const data = await res.json();

      if (res.ok && data.url) {
        // Redirect to Stripe checkout hosting
        window.location.href = data.url;
      } else {
        setError(data.message || 'Payment initiation failed. Please try again.');
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to reach payment server.');
      setLoading(false);
    }
  };

  if (authLoading || cart.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[500px]">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 text-left">
      <Link href="/cart" className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-400 hover:text-white mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to Cart
      </Link>

      <h1 className="text-3xl font-extrabold tracking-tight text-white mb-8">Shipping Checkout</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        
        {/* Shipping Form */}
        <div className="lg:col-span-2">
          <div className="glass-card rounded-2xl p-6 border border-zinc-900">
            <h2 className="text-lg font-bold text-white mb-6">Shipping Address</h2>
            
            {error && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs text-rose-400 mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1.5">Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="123 Aura Blvd, Suite 100"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1.5">City</label>
                  <input
                    type="text"
                    required
                    placeholder="San Francisco"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1.5">State / Province</label>
                  <input
                    type="text"
                    required
                    placeholder="CA"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1.5">Postal Code</label>
                  <input
                    type="text"
                    required
                    placeholder="94105"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1.5">Country</label>
                  <input
                    type="text"
                    required
                    placeholder="United States"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 flex items-center justify-center gap-2 rounded-full bg-indigo-600 py-4 text-sm font-bold text-white glow-indigo hover:bg-indigo-700 transition-all"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <CreditCard className="h-4.5 w-4.5" />
                    Proceed to Payment Gateway
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Totals Summary */}
        <div className="lg:col-span-1">
          <div className="glass-card rounded-2xl p-6 border border-zinc-850 space-y-6">
            <h2 className="text-lg font-bold text-white">Order Review</h2>
            
            {/* Items scroll */}
            <div className="divide-y divide-zinc-900 overflow-y-auto max-h-60 pr-1 space-y-3">
              {cart.map((item) => (
                <div key={item.product} className="flex justify-between items-center pt-3 first:pt-0">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover" />
                    <div>
                      <p className="text-xs font-bold text-white truncate max-w-[120px]">{item.name}</p>
                      <p className="text-[10px] text-zinc-500">Qty: {item.qty}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-white">${(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <hr className="border-zinc-900" />

            {/* Price Calculations */}
            <div className="space-y-3 text-xs text-zinc-450">
              <div className="flex justify-between">
                <span>Subtotal ({itemsCount} items)</span>
                <span className="font-semibold text-white">${itemsPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span className="font-semibold text-white">
                  {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax (8%)</span>
                <span className="font-semibold text-white">${taxPrice.toFixed(2)}</span>
              </div>
              <hr className="border-zinc-900" />
              <div className="flex justify-between text-sm font-extrabold text-white">
                <span>Total</span>
                <span className="text-base font-black text-indigo-400">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-zinc-900/40 p-3 border border-zinc-800 text-[10px] text-zinc-550 leading-relaxed">
              <ShieldCheck className="h-5 w-5 text-indigo-400 shrink-0" />
              <span>Payments are securely processed by Stripe. Your billing details are never stored on our servers.</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
