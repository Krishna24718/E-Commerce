'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-zinc-850 bg-zinc-950/80 backdrop-blur-md text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          
          {/* Logo / Brand Info */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-white">
              <span className="flex items-center justify-center rounded-lg bg-indigo-600 p-1.5 text-white glow-indigo">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <span>AURA<span className="text-indigo-400">STORE</span></span>
            </Link>
            <p className="text-sm text-zinc-500">
              A premium, full-featured online store showcasing modern design aesthetics, secure payments, and dynamic control.
            </p>
            <div className="flex gap-4 mt-2">
              <a href="#" className="hover:text-white transition-colors" aria-label="GitHub">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                  <path d="M9 18c-4.51 2-5-2-7-2" />
                </svg>
              </a>
              <a href="#" className="hover:text-white transition-colors" aria-label="Twitter">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
                </svg>
              </a>
              <a href="#" className="hover:text-white transition-colors" aria-label="LinkedIn">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
            </div>
          </div>

          {/* Shopping Categories */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Shop Categories</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/products?category=Electronics" className="hover:text-indigo-400 transition-colors">Electronics</Link></li>
              <li><Link href="/products?category=Accessories" className="hover:text-indigo-400 transition-colors">Accessories</Link></li>
              <li><Link href="/products?category=Apparel" className="hover:text-indigo-400 transition-colors">Apparel</Link></li>
              <li><Link href="/products?category=Gear" className="hover:text-indigo-400 transition-colors">Gear</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Customer Care</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/orders" className="hover:text-indigo-400 transition-colors">Track Orders</Link></li>
              <li><Link href="/cart" className="hover:text-indigo-400 transition-colors">Shopping Cart</Link></li>
              <li><a href="#" className="hover:text-indigo-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition-colors">Terms of Service</a></li>
            </ul>
          </div>

          {/* Developer details */}
          <div>
            <h3 className="text-sm font-semibold text-indigo-400 tracking-wider uppercase mb-4">Developed By</h3>
            <p className="text-sm text-white font-medium mb-1">Krishna Mullappilly Unnikrishnan</p>
            <p className="text-xs text-zinc-500 mb-3">Full Stack E-Commerce Engineering Project</p>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3.5 text-xs text-zinc-500">
              <span className="text-indigo-300 font-semibold">Seed Admin Account:</span><br />
              Email: <code className="text-zinc-300 font-mono">admin@ecommerce.com</code><br />
              Pass: <code className="text-zinc-300 font-mono">admin123</code>
            </div>
          </div>

        </div>

        <hr className="my-8 border-zinc-900" />
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row text-xs text-zinc-650">
          <p>&copy; {new Date().getFullYear()} AuraStore E-Commerce. All rights reserved.</p>
          <p>Created by Krishna Mullappilly Unnikrishnan</p>
        </div>
      </div>
    </footer>
  );
}
