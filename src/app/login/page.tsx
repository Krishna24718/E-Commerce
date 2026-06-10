'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { Sparkles, Loader2, KeyRound, Mail, UserPlus, LogIn } from 'lucide-react';

function LoginContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setUserState, checkAuth, user } = useApp();

  const redirect = searchParams.get('redirect') || '/';

  // If already logged in, redirect away
  useEffect(() => {
    if (user) {
      router.push(redirect);
    }
  }, [user, redirect, router]);

  // View state: 'login' | 'register'
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status states
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Clear errors when toggling modes
  useEffect(() => {
    setError('');
    setSuccess('');
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validations
    if (!email || !password) {
      setError('Email and Password are required.');
      setLoading(false);
      return;
    }

    if (mode === 'register' && !name) {
      setError('Please provide your name.');
      setLoading(false);
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(data.message || 'Success!');
        setUserState(data.user);
        await checkAuth(); // Sync context
        router.push(redirect);
      } else {
        setError(data.message || 'An error occurred. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative min-h-[600px]">
      <div className="absolute top-1/2 left-1/2 -z-10 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/10 blur-[80px]"></div>

      <div className="w-full max-w-md space-y-8 glass rounded-3xl p-8 border border-zinc-850 shadow-2xl">
        {/* Header */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-2xl font-bold tracking-tight text-white mb-6">
            <span className="flex items-center justify-center rounded-lg bg-indigo-600 p-2 text-white glow-indigo">
              <Sparkles className="h-5 w-5" />
            </span>
            <span>AURA<span className="text-indigo-400">STORE</span></span>
          </Link>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            {mode === 'login' ? 'Sign in to AuraStore' : 'Create your account'}
          </h2>
          <p className="mt-2 text-xs text-zinc-500">
            {mode === 'login'
              ? 'Enter your credentials to access your premium dashboard'
              : 'Sign up to register a customer account and process orders'}
          </p>
        </div>

        {/* Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs text-rose-400 text-left">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3.5 text-xs text-emerald-400 text-left">
              {success}
            </div>
          )}

          <div className="space-y-4 rounded-md shadow-sm text-left">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1.5">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Krishna Unnikrishnan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1.5">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="admin@ecommerce.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-455 uppercase mb-1.5">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-zinc-455 uppercase mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative flex w-full justify-center rounded-full bg-indigo-600 py-3.5 text-sm font-bold text-white transition-all hover:bg-indigo-700 glow-indigo"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : mode === 'login' ? (
              <span className="flex items-center gap-2">
                <LogIn className="h-4 w-4" />
                Sign In
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                Create Account
              </span>
            )}
          </button>
        </form>

        {/* Footer toggles */}
        <div className="text-center text-sm text-zinc-500">
          {mode === 'login' ? (
            <p>
              Don't have an account?{' '}
              <button onClick={() => setMode('register')} className="font-semibold text-indigo-400 hover:text-indigo-305 hover:underline">
                Sign up
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button onClick={() => setMode('login')} className="font-semibold text-indigo-400 hover:text-indigo-305 hover:underline">
                Sign in
              </button>
            </p>
          )}
        </div>

        {/* Demo Credentials Alert */}
        <div className="rounded-xl border border-zinc-850 bg-zinc-900/20 p-4 text-left text-xs text-zinc-550">
          <p className="font-semibold text-indigo-300 mb-1 flex items-center gap-1.5">
            <KeyRound className="h-3.5 w-3.5" />
            Local Seed Accounts:
          </p>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div>
              <p className="font-semibold text-zinc-400">Admin Account</p>
              <p>Email: <code className="text-indigo-400">admin@ecommerce.com</code></p>
              <p>Pass: <code className="text-zinc-400">admin123</code></p>
            </div>
            <div>
              <p className="font-semibold text-zinc-400">Customer Account</p>
              <p>Email: <code className="text-indigo-400">customer@ecommerce.com</code></p>
              <p>Pass: <code className="text-zinc-400">customer123</code></p>
            </div>
          </div>
          <p className="mt-3 text-[10px] italic text-zinc-600">
            *Ensure database is seeded by navigating to <code className="text-zinc-500">/api/seed</code> to register these default credentials.
          </p>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-1 items-center justify-center min-h-[500px]">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
