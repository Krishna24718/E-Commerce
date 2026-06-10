'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, ShoppingCart, Home } from 'lucide-react';

export default function CancelPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="absolute top-1/2 left-1/2 -z-10 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/10 blur-[80px]"></div>

      <div className="glass rounded-3xl p-8 border border-zinc-850 shadow-2xl space-y-6">
        
        {/* Warning Icon */}
        <div className="flex flex-col items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/15 text-rose-400 mb-4">
            <AlertTriangle className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-black text-white">Payment Canceled</h1>
          <p className="text-xs text-zinc-500 mt-1">Your transaction was not completed, and you have not been charged.</p>
        </div>

        <p className="text-sm text-zinc-400 leading-relaxed">
          If you encountered an error, you can return to your cart and attempt checkout again. Your items remain saved in your cart.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col gap-3 pt-2">
          <Link
            href="/cart"
            className="w-full flex items-center justify-center gap-2 rounded-full bg-indigo-600 py-3.5 text-xs font-bold text-white transition-all hover:bg-indigo-700 glow-indigo"
          >
            <ShoppingCart className="h-4 w-4" />
            Return to Cart & Try Again
          </Link>
          <Link
            href="/"
            className="w-full flex items-center justify-center gap-2 rounded-full border border-zinc-855 bg-zinc-900/40 py-3.5 text-xs font-bold text-zinc-300 transition-all hover:bg-zinc-900 hover:text-white"
          >
            <Home className="h-4 w-4" />
            Return to Homepage
          </Link>
        </div>

      </div>
    </div>
  );
}
