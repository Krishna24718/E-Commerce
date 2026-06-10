'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Star, Search, SlidersHorizontal, ArrowUpDown, X, Loader2 } from 'lucide-react';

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

function ProductsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-10 w-48 rounded bg-zinc-850 animate-pulse mb-8"></div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 animate-pulse">
        <div className="h-96 rounded-2xl bg-zinc-850 lg:col-span-1"></div>
        <div className="lg:col-span-3 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 rounded-2xl bg-zinc-850 p-4"></div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state from URL query or defaults
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [rating, setRating] = useState(searchParams.get('rating') || '0');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync state if URL changes directly
  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setCategory(searchParams.get('category') || 'All');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setRating(searchParams.get('rating') || '0');
    setSort(searchParams.get('sort') || 'newest');
  }, [searchParams]);

  // Fetch products based on state filters
  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (search) queryParams.set('search', search);
        if (category && category !== 'All') queryParams.set('category', category);
        if (minPrice) queryParams.set('minPrice', minPrice);
        if (maxPrice) queryParams.set('maxPrice', maxPrice);
        if (rating && rating !== '0') queryParams.set('rating', rating);
        if (sort) queryParams.set('sort', sort);

        const res = await fetch(`/api/products?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products);
          setCategories(data.categories);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    }

    const delayDebounce = setTimeout(() => {
      fetchProducts();
    }, 300); // Debounce to prevent immediate overlapping requests on keystrokes

    return () => clearTimeout(delayDebounce);
  }, [search, category, minPrice, maxPrice, rating, sort]);

  // Update Router Query
  const updateUrl = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== 'All' && value !== '0') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/products?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push('/products');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title / Search */}
      <div className="flex flex-col gap-4 border-b border-zinc-900 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-left">
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Shop Products</h1>
          <p className="text-xs text-zinc-500 mt-1">
            Showing {products.length} premium creations
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full max-w-xs">
          <input
            type="text"
            placeholder="Search items..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              updateUrl('search', e.target.value);
            }}
            className="w-full rounded-lg border border-zinc-850 bg-zinc-900/50 px-4 py-2 pl-10 text-sm text-zinc-200 outline-none focus:border-indigo-500"
          />
          <Search className="absolute top-2.5 left-3.5 h-4 w-4 text-zinc-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 mt-8">
        
        {/* Filters Sidebar (Desktop) */}
        <aside className="hidden lg:col-span-1 lg:block text-left space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <SlidersHorizontal className="h-4.5 w-4.5 text-indigo-400" />
              Filters
            </h2>
            <button
              onClick={clearFilters}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              Reset All
            </button>
          </div>

          {/* Categories */}
          <div className="border-t border-zinc-900 pt-5">
            <h3 className="text-sm font-bold text-white mb-3">Categories</h3>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  setCategory('All');
                  updateUrl('category', 'All');
                }}
                className={`text-left text-sm px-3 py-2 rounded-lg font-medium transition-colors ${
                  category === 'All'
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/20'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategory(cat);
                    updateUrl('category', cat);
                  }}
                  className={`text-left text-sm px-3 py-2 rounded-lg font-medium transition-colors ${
                    category === cat
                      ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/20'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="border-t border-zinc-900 pt-5">
            <h3 className="text-sm font-bold text-white mb-3">Price Range ($)</h3>
            <div className="flex gap-3 items-center">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  updateUrl('minPrice', e.target.value);
                }}
                className="w-full rounded-lg border border-zinc-850 bg-zinc-900/40 px-3 py-1.5 text-xs text-zinc-300 outline-none"
              />
              <span className="text-zinc-650">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  updateUrl('maxPrice', e.target.value);
                }}
                className="w-full rounded-lg border border-zinc-850 bg-zinc-900/40 px-3 py-1.5 text-xs text-zinc-300 outline-none"
              />
            </div>
          </div>

          {/* Ratings Filter */}
          <div className="border-t border-zinc-900 pt-5">
            <h3 className="text-sm font-bold text-white mb-3">Customer Rating</h3>
            <div className="flex flex-col gap-2">
              {[4, 3, 2].map((stars) => (
                <button
                  key={stars}
                  onClick={() => {
                    const val = stars.toString();
                    setRating(val);
                    updateUrl('rating', val);
                  }}
                  className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-colors ${
                    rating === stars.toString()
                      ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/20'
                      : 'text-zinc-450 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  <div className="flex items-center text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < stars ? 'fill-current' : 'text-zinc-800'
                        }`}
                      />
                    ))}
                  </div>
                  <span>& Up</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Products Grid Section */}
        <section className="lg:col-span-3">
          
          {/* Mobile Filter & Sort Bar */}
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4 mb-6">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex lg:hidden items-center gap-2 rounded-lg border border-zinc-850 bg-zinc-900/50 px-4 py-2 text-sm text-zinc-350 hover:text-white"
            >
              <SlidersHorizontal className="h-4.5 w-4.5" />
              Filter
            </button>

            {/* Sort Select */}
            <div className="flex items-center gap-2 ml-auto text-sm text-zinc-450">
              <ArrowUpDown className="h-4 w-4 text-indigo-400" />
              <span>Sort:</span>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  updateUrl('sort', e.target.value);
                }}
                className="rounded-lg border border-zinc-850 bg-zinc-900 px-3 py-1.5 text-zinc-250 outline-none focus:border-indigo-500"
              >
                <option value="newest">Newest Releases</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
                <option value="ratingDesc">Top Customer Rated</option>
              </select>
            </div>
          </div>

          {/* Load indicator */}
          {loading ? (
            <div className="flex h-96 items-center justify-center">
              <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
            </div>
          ) : products.length === 0 ? (
            /* Empty State */
            <div className="glass-card flex flex-col items-center justify-center rounded-2xl py-24 text-center">
              <Search className="h-12 w-12 text-zinc-600 mb-4" />
              <h3 className="text-xl font-bold text-white">No products found</h3>
              <p className="text-sm text-zinc-550 mt-1 max-w-sm">
                Try widening your price range, changing categories, or clearing search filters.
              </p>
              <button
                onClick={clearFilters}
                className="mt-6 rounded-full bg-indigo-600 px-6 py-2.5 text-xs font-semibold text-white glow-indigo hover:bg-indigo-700"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            /* Products Grid */
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <Link
                  key={product._id}
                  href={`/products/${product._id}`}
                  className="glass-card group flex flex-col overflow-hidden rounded-2xl p-4 text-left"
                >
                  <div className="aspect-square overflow-hidden rounded-xl bg-zinc-900 mb-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-semibold text-zinc-500 mb-1">
                    <span>{product.brand}</span>
                    <span className="text-indigo-400">{product.category}</span>
                  </div>

                  <h3 className="text-base font-bold text-white truncate group-hover:text-indigo-400 transition-colors mb-1.5">
                    {product.name}
                  </h3>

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

                  <div className="mt-auto flex items-center justify-between">
                    <span className="text-lg font-extrabold text-white">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      View details
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Filters Drawer Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileFiltersOpen(false)}></div>
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-zinc-950 p-6 border-l border-zinc-900 text-left">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-white">Filter Products</h2>
              <button onClick={() => setMobileFiltersOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Categories */}
            <div className="border-t border-zinc-900 pt-5">
              <h3 className="text-sm font-bold text-white mb-3">Categories</h3>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    setCategory('All');
                    updateUrl('category', 'All');
                    setMobileFiltersOpen(false);
                  }}
                  className={`text-left text-sm px-3 py-2 rounded-lg font-medium transition-colors ${
                    category === 'All' ? 'bg-indigo-600/15 text-indigo-400' : 'text-zinc-400'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setCategory(cat);
                      updateUrl('category', cat);
                      setMobileFiltersOpen(false);
                    }}
                    className={`text-left text-sm px-3 py-2 rounded-lg font-medium transition-colors ${
                      category === cat ? 'bg-indigo-600/15 text-indigo-400' : 'text-zinc-400'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="border-t border-zinc-900 pt-5 mt-5">
              <h3 className="text-sm font-bold text-white mb-3">Price Range ($)</h3>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    updateUrl('minPrice', e.target.value);
                  }}
                  className="w-full rounded-lg border border-zinc-850 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 outline-none"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    updateUrl('maxPrice', e.target.value);
                  }}
                  className="w-full rounded-lg border border-zinc-850 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 outline-none"
                />
              </div>
            </div>

            {/* Ratings Filter */}
            <div className="border-t border-zinc-900 pt-5 mt-5">
              <h3 className="text-sm font-bold text-white mb-3">Customer Rating</h3>
              <div className="flex flex-col gap-2">
                {[4, 3, 2].map((stars) => (
                  <button
                    key={stars}
                    onClick={() => {
                      setRating(stars.toString());
                      updateUrl('rating', stars.toString());
                      setMobileFiltersOpen(false);
                    }}
                    className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-colors ${
                      rating === stars.toString() ? 'bg-indigo-600/15 text-indigo-400' : 'text-zinc-450'
                    }`}
                  >
                    <div className="flex items-center text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < stars ? 'fill-current' : 'text-zinc-800'}`} />
                      ))}
                    </div>
                    <span>& Up</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                clearFilters();
                setMobileFiltersOpen(false);
              }}
              className="mt-8 rounded-lg bg-zinc-900 border border-zinc-800 py-2.5 text-xs font-semibold text-zinc-300 hover:text-white"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductsContent />
    </Suspense>
  );
}
