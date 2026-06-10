'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';

export default function CartPage() {
  const { cart, removeFromCart, updateCartQty, user } = useApp();
  const router = useRouter();

  const handleCheckout = () => {
    if (!user) {
      router.push('/login?redirect=/checkout');
    } else {
      router.push('/checkout');
    }
  };

  const itemsPrice = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const itemsCount = cart.reduce((acc, item) => acc + item.qty, 0);
  
  // Shipping rule: Free above $100, else $10
  const isFreeShipping = itemsPrice >= 100;
  const shippingCost = itemsPrice === 0 ? 0 : isFreeShipping ? 0 : 10;
  const estimatedTax = Number((itemsPrice * 0.08).toFixed(2));
  const estimatedTotal = itemsPrice + shippingCost + estimatedTax;

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="glass-card flex flex-col items-center justify-center rounded-3xl py-16 px-6 border border-zinc-900">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400 mb-6">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">Your cart is empty</h2>
          <p className="text-sm text-zinc-500 mt-2 max-w-xs">
            Looks like you haven't added anything to your cart yet. Explore our premium creations today!
          </p>
          <Link
            href="/products"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-8 py-3 text-sm font-semibold text-white glow-indigo hover:bg-indigo-700"
          >
            Start Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 text-left">
      <h1 className="text-3xl font-extrabold tracking-tight text-white mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.product}
              className="glass-card flex flex-col gap-4 rounded-2xl p-5 border border-zinc-900 sm:flex-row sm:items-center sm:justify-between"
            >
              {/* Product Info */}
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-20 w-20 rounded-xl object-cover"
                />
                <div>
                  <Link href={`/products/${item.product}`} className="text-base font-bold text-white hover:text-indigo-400 transition-colors">
                    {item.name}
                  </Link>
                  <p className="text-sm font-semibold text-indigo-400 mt-1">
                    ${item.price.toFixed(2)} each
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between sm:justify-end gap-6 border-t border-zinc-900/60 pt-4 sm:border-none sm:pt-0">
                
                {/* Quantity */}
                <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900/60 p-1">
                  <button
                    onClick={() => updateCartQty(item.product, item.qty - 1)}
                    className="h-8 w-8 text-zinc-400 hover:text-white"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-zinc-200">
                    {item.qty}
                  </span>
                  <button
                    onClick={() => updateCartQty(item.product, item.qty + 1)}
                    className="h-8 w-8 text-zinc-400 hover:text-white"
                  >
                    +
                  </button>
                </div>

                {/* Subtotal & Delete */}
                <div className="flex items-center gap-4">
                  <span className="text-base font-extrabold text-white w-20 text-right">
                    ${(item.price * item.qty).toFixed(2)}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.product)}
                    className="rounded-lg p-2 text-zinc-500 hover:bg-rose-950/20 hover:text-rose-400"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>

              </div>

            </div>
          ))}
        </div>

        {/* Cart Summary Card */}
        <div className="lg:col-span-1">
          <div className="glass-card rounded-2xl p-6 border border-zinc-850 sticky top-24">
            <h2 className="text-lg font-bold text-white mb-6">Order Summary</h2>

            {/* Calculations */}
            <div className="space-y-4 text-sm text-zinc-400">
              <div className="flex justify-between">
                <span>Subtotal ({itemsCount} items)</span>
                <span className="font-semibold text-white">${itemsPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Shipping</span>
                {isFreeShipping ? (
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <Truck className="h-4 w-4" />
                    Free
                  </span>
                ) : (
                  <span className="font-semibold text-white">${shippingCost.toFixed(2)}</span>
                )}
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax (8%)</span>
                <span className="font-semibold text-white">${estimatedTax.toFixed(2)}</span>
              </div>

              {/* Free shipping progress bar */}
              {!isFreeShipping && (
                <div className="border-t border-zinc-900 pt-4 mt-2">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span>Add <strong className="text-white">${(100 - itemsPrice).toFixed(2)}</strong> for free shipping</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600"
                      style={{ width: `${(itemsPrice / 100) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              <hr className="border-zinc-900" />

              <div className="flex justify-between text-base font-extrabold text-white pt-2">
                <span>Total</span>
                <span className="text-xl font-black text-indigo-400">
                  ${estimatedTotal.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full mt-8 flex items-center justify-center gap-2 rounded-full bg-indigo-600 py-4 text-sm font-bold text-white glow-indigo hover:bg-indigo-700 transition-all"
            >
              Proceed to Checkout
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
