import { NextResponse } from 'next/server';

// Optimistic gate: sends visitors without a session cookie to /login.
// The real check (is the session valid, is the user active) happens in the pages and API routes themselves.
export function proxy(request) {
  const has = request.cookies.has('ps_session');
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/dashboard') && !has) return NextResponse.redirect(new URL('/login', request.url));
  if ((pathname === '/login' || pathname === '/forgot-password') && has) return NextResponse.redirect(new URL('/dashboard', request.url));
  return NextResponse.next();
}

export const config = { matcher: ['/dashboard/:path*', '/login', '/forgot-password'] };
