'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { Star, ArrowLeft, ShoppingCart, Loader2, Sparkles, MessageSquare, AlertCircle } from 'lucide-react';

interface Review {
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  brand: string;
  countInStock: number;
  rating: number;
  numReviews: number;
  reviews: Review[];
}

export default function ProductDetailPage() {
  const { id } = useParams() as { id: string };
  const { addToCart, user } = useApp();
  const router = useRouter();

  // State
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data.product);
        } else {
          router.push('/products');
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        router.push('/products');
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchProduct();
  }, [id, router]);

  const handleAddToCart = () => {
    if (!product) return;
    setAdding(true);
    addToCart({
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty,
      countInStock: product.countInStock,
    });
    
    setTimeout(() => {
      setAdding(false);
    }, 800);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!comment.trim()) {
      setReviewError('Please write a comment.');
      return;
    }

    setSubmittingReview(true);
    setReviewError('');
    setReviewSuccess('');

    try {
      const res = await fetch(`/api/products/${id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating,
          comment: comment.trim(),
          name: user.name,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setReviewSuccess('Review submitted successfully!');
        setProduct(data.product);
        setComment('');
        setRating(5);
      } else {
        setReviewError(data.message || 'Failed to submit review.');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      setReviewError('Internal server error.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[500px]">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="h-12 w-12 text-rose-500 mb-4" />
        <h3 className="text-xl font-bold text-white">Product not found</h3>
        <Link href="/products" className="mt-4 text-indigo-400 hover:underline">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back Link */}
      <Link href="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-400 hover:text-white mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* Left Column: Product Image */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute inset-0 rounded-3xl bg-indigo-500/5 blur-[80px]"></div>
          <div className="glass overflow-hidden rounded-3xl p-4 border border-zinc-850">
            <img
              src={product.image}
              alt={product.name}
              className="w-full rounded-2xl object-cover object-center shadow-xl transition-all duration-700 hover:scale-102"
              style={{ maxHeight: '450px' }}
            />
          </div>
        </div>

        {/* Right Column: Details */}
        <div className="flex flex-col text-left">
          <div className="flex justify-between items-center text-xs uppercase tracking-wider font-semibold text-zinc-500 mb-2">
            <span>{product.brand}</span>
            <span className="text-indigo-400">{product.category}</span>
          </div>

          <h1 className="text-3xl font-extrabold text-white sm:text-4xl mb-4">
            {product.name}
          </h1>

          {/* Rating Summary */}
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4.5 w-4.5 ${
                    i < Math.floor(product.rating) ? 'fill-current' : 'text-zinc-700'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-zinc-400">
              {product.rating.toFixed(1)} rating ({product.numReviews} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="border-t border-zinc-900 py-4 mb-6">
            <span className="text-3xl font-black text-white">
              ${product.price.toFixed(2)}
            </span>
          </div>

          {/* Description */}
          <div className="mb-8">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">Description</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Cart Control Panel */}
          <div className="glass-card rounded-2xl p-6 border border-zinc-850 mb-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-zinc-450">Availability:</span>
              {product.countInStock > 0 ? (
                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/25">
                  In Stock ({product.countInStock})
                </span>
              ) : (
                <span className="rounded-full bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-400 border border-rose-500/25">
                  Out of Stock
                </span>
              )}
            </div>

            {product.countInStock > 0 && (
              <div className="flex items-center justify-between gap-4 mb-6">
                <span className="text-sm text-zinc-455">Quantity:</span>
                <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900/60 p-1">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="h-8 w-8 text-zinc-400 hover:text-white"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-sm font-semibold text-zinc-200">{qty}</span>
                  <button
                    onClick={() => setQty(Math.min(product.countInStock, qty + 1))}
                    className="h-8 w-8 text-zinc-400 hover:text-white"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleAddToCart}
              disabled={product.countInStock === 0 || adding}
              className={`w-full flex items-center justify-center gap-2 rounded-full py-4 text-sm font-bold text-white transition-all ${
                product.countInStock === 0
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-850'
                  : adding
                  ? 'bg-emerald-600 glow-indigo'
                  : 'bg-indigo-600 hover:bg-indigo-700 glow-indigo'
              }`}
            >
              <ShoppingCart className="h-5 w-5" />
              {product.countInStock === 0
                ? 'Sold Out'
                : adding
                ? 'Item Added!'
                : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews & Form Section */}
      <section className="mt-16 border-t border-zinc-900 pt-16 text-left">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          
          {/* Customer Reviews List */}
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-8">
              <MessageSquare className="h-5.5 w-5.5 text-indigo-400" />
              Customer Reviews
            </h2>

            {product.reviews.length === 0 ? (
              <div className="rounded-2xl border border-zinc-900 bg-zinc-950/20 p-8 text-center text-zinc-550">
                No reviews yet. Be the first to express your thoughts!
              </div>
            ) : (
              <div className="space-y-6">
                {product.reviews.map((rev, idx) => (
                  <div key={idx} className="glass-card rounded-2xl p-5 border border-zinc-900/60">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="text-sm font-bold text-white">{rev.name}</h4>
                        <span className="text-[10px] text-zinc-500">
                          {new Date(rev.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center text-amber-500">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < rev.rating ? 'fill-current' : 'text-zinc-800'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-zinc-400 italic">"{rev.comment}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Write a Review Form */}
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-8">
              <Sparkles className="h-5.5 w-5.5 text-indigo-400" />
              Write a Review
            </h2>

            {user ? (
              <form onSubmit={handleReviewSubmit} className="glass-card rounded-2xl p-6 border border-zinc-850 space-y-4">
                
                {reviewError && (
                  <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-455">
                    {reviewError}
                  </div>
                )}
                {reviewSuccess && (
                  <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-455">
                    {reviewSuccess}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                    Rating
                  </label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  >
                    <option value="5">5 Stars - Outstanding</option>
                    <option value="4">4 Stars - Excellent</option>
                    <option value="3">3 Stars - Good</option>
                    <option value="2">2 Stars - Fair</option>
                    <option value="1">1 Star - Poor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                    Comments
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Share your detailed experience with this product..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-650 outline-none focus:border-indigo-500 resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full flex items-center justify-center gap-2 rounded-full bg-indigo-600 py-3 text-xs font-bold text-white hover:bg-indigo-700 transition-all"
                >
                  {submittingReview ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Submit Review'
                  )}
                </button>
              </form>
            ) : (
              <div className="rounded-2xl border border-zinc-900 bg-zinc-950/20 p-8 text-center text-zinc-550 text-sm">
                Please{' '}
                <Link href={`/login?redirect=/products/${product._id}`} className="text-indigo-400 font-semibold hover:underline">
                  Sign In
                </Link>{' '}
                to leave a customer review.
              </div>
            )}
          </div>

        </div>
      </section>
    </div>
  );
}
