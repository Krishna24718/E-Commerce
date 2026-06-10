import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'AuraStore | Premium E-Commerce Experience',
  description: 'A state-of-the-art e-commerce platform built with Next.js, Stripe, MongoDB, and Docker. Created by Krishna Mullappilly Unnikrishnan.',
  keywords: 'ecommerce, nextjs, react, stripe, tailwindcss, mongodb, premium design',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100 font-sans selection:bg-indigo-600 selection:text-white">
        <AppProvider>
          {/* Decorative mesh glow backgrounds */}
          <div className="absolute top-0 left-1/4 -z-10 h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[120px] animate-pulse-slow"></div>
          <div className="absolute top-[800px] right-1/4 -z-10 h-[600px] w-[600px] rounded-full bg-violet-500/5 blur-[150px] animate-pulse-slow"></div>

          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
