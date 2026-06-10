import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;

  const url = request.nextUrl.clone();
  const isCheckoutPath = url.pathname.startsWith('/checkout');
  const isAdminPath = url.pathname.startsWith('/admin');

  if (isCheckoutPath || isAdminPath) {
    if (!token) {
      url.pathname = '/login';
      url.searchParams.set('redirect', request.nextUrl.pathname);
      return NextResponse.redirect(url);
    }

    try {
      // Decode JWT payload (Edge safe base64url decode)
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid JWT format');
      }
      
      // Convert base64url to base64
      let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      // Pad base64 if necessary
      const pad = base64.length % 4;
      if (pad) {
        base64 += '='.repeat(4 - pad);
      }
      
      const payload = JSON.parse(atob(base64));

      if (isAdminPath && !payload.isAdmin) {
        url.pathname = '/';
        return NextResponse.redirect(url);
      }
    } catch (error) {
      console.error('Middleware token decode error:', error);
      url.pathname = '/login';
      const response = NextResponse.redirect(url);
      response.cookies.delete('token');
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/checkout/:path*', '/admin/:path*'],
};
