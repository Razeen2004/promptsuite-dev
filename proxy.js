import { NextResponse } from 'next/server';

// Optimistic gate: sends visitors without a session cookie to /login.
// The real check (is the session valid, is the user active) happens in the pages and API routes themselves.
// /login does its own check, so a stale cookie can never cause a redirect loop.
export function proxy(request) {
  if (!request.cookies.has('ps_session')) return NextResponse.redirect(new URL('/login', request.url));
  return NextResponse.next();
}

export const config = { matcher: ['/dashboard/:path*'] };
