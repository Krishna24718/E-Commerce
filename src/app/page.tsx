'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowRight, ShieldCheck, Truck, RotateCcw, HelpCircle, Star, Sparkles } from 'lucide-react';

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  rating: number;
  numReviews: number;
  brand: string;
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          // Take first 4 products as featured
          setProducts(data.products.slice(0, 4));
        }
      } catch (error) {
        console.error('Error fetching featured products:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  const categories = [
    {
      name: 'Electronics',
      description: 'Quantum tech & immersive sound',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80',
      href: '/products?category=Electronics',
    },
    {
      name: 'Accessories',
      description: 'Elegant chronographs & essentials',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80',
      href: '/products?category=Accessories',
    },
    {
      name: 'Apparel',
      description: 'Streetwear & cozy heavyweights',
      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80',
      href: '/products?category=Apparel',
    },
    {
      name: 'Gear',
      description: 'Backpacks & travel utility',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80',
      href: '/products?category=Gear',
    },
  ];

  return (
    <div className="relative pb-16">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
            
            {/* Left Column: Text */}
            <div className="flex flex-col gap-6 text-left">
              <div className="inline-flex max-w-fit items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Premium E-Commerce Platform</span>
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
                Uncompromising <br />
                <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Design & Quality
                </span>
              </h1>
              <p className="text-base text-zinc-400 sm:text-lg">
                Explore our curated collection of quantum audio gear, premium apparel, and timeless accessories. Handcrafted details for the modern lifestyle.
              </p>
              <div className="flex flex-wrap gap-4 mt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white glow-indigo transition-all hover:bg-indigo-700"
                >
                  <ShoppingBag className="h-4.5 w-4.5" />
                  Explore Catalog
                </Link>
                <a
                  href="#categories"
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-850 bg-zinc-900/40 px-6 py-3.5 text-sm font-semibold text-zinc-300 transition-all hover:bg-zinc-900 hover:text-white"
                >
                  Categories
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Right Column: Floating Visual */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute inset-0 rounded-3xl bg-indigo-500/10 blur-[80px]"></div>
              <div className="glass-card relative overflow-hidden rounded-3xl p-6 glow-indigo">
                <img
                  src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"
                  alt="Premium Headset Hero"
                  className="w-full rounded-2xl object-cover object-center shadow-xl transition-all duration-700 hover:scale-105"
                  style={{ maxHeight: '350px' }}
                />
                <div className="mt-6 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-indigo-400 font-semibold tracking-wider uppercase">Hot Release</span>
                    <h3 className="text-lg font-bold text-white mt-0.5">Quantum Glide Headset</h3>
                  </div>
                  <Link
                    href="/products?search=Quantum"
                    className="rounded-full bg-zinc-900 border border-zinc-800 p-2 text-zinc-400 hover:text-white hover:border-indigo-500"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="border-y border-zinc-900 bg-zinc-950/40 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600/15 text-indigo-400">
                <Truck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Free Shipping</h4>
                <p className="text-xs text-zinc-500">On all orders above $100</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-650/15 text-emerald-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Secure Checkout</h4>
                <p className="text-xs text-zinc-500">100% encrypted Stripe gateway</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pink-650/15 text-pink-400">
                <RotateCcw className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Easy Returns</h4>
                <p className="text-xs text-zinc-500">30-day money-back guarantee</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-650/15 text-violet-400">
                <HelpCircle className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">24/7 Support</h4>
                <p className="text-xs text-zinc-500">Instant expert chat assistance</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section id="categories" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Shop by Category</h2>
            <p className="mx-auto mt-3 max-w-md text-zinc-550 text-sm">
              Discover products tailored to your precise aesthetic and functional needs.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat, idx) => (
              <Link key={idx} href={cat.href} className="group relative overflow-hidden rounded-2xl border border-zinc-850 bg-zinc-900/40 aspect-square">
                {/* Image Overlay */}
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent"></div>
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                
                {/* Content */}
                <div className="absolute bottom-6 left-6 z-20 flex flex-col gap-1.5 text-left">
                  <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 border-t border-zinc-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div className="text-left">
              <h2 className="text-3xl font-extrabold tracking-tight text-white">Featured Products</h2>
              <p className="mt-2 text-zinc-550 text-sm">
                Our most-loved handpicked essentials, ready to dispatch.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-400 hover:text-indigo-300"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            /* Skeleton Loading Grid */
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="glass-card animate-pulse rounded-2xl p-4">
                  <div className="aspect-square w-full rounded-xl bg-zinc-850 mb-4"></div>
                  <div className="h-4 w-2/3 rounded bg-zinc-850 mb-2"></div>
                  <div className="h-3 w-1/3 rounded bg-zinc-850 mb-4"></div>
                  <div className="h-5 w-1/2 rounded bg-zinc-850"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <Link
                  key={product._id}
                  href={`/products/${product._id}`}
                  className="glass-card flex flex-col overflow-hidden rounded-2xl p-4 text-left"
                >
                  {/* Image Container */}
                  <div className="aspect-square overflow-hidden rounded-xl bg-zinc-900 mb-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    />
                  </div>

                  {/* Category & Brand */}
                  <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-semibold text-zinc-500 mb-1">
                    <span>{product.brand}</span>
                    <span className="text-indigo-400">{product.category}</span>
                  </div>

                  {/* Name */}
                  <h3 className="text-base font-bold text-white truncate hover:text-indigo-400 transition-colors mb-1.5">
                    {product.name}
                  </h3>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-3">
                    <div className="flex items-center text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < Math.floor(product.rating) ? 'fill-current' : 'text-zinc-700'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-zinc-500">({product.numReviews})</span>
                  </div>

                  {/* Price */}
                  <div className="mt-auto flex items-center justify-between">
                    <span className="text-lg font-extrabold text-white">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="text-xs font-semibold text-indigo-400 group-hover:text-white bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
                      View details
                    </span>
                  </div>

                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
