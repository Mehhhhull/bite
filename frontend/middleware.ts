import { NextResponse, type NextRequest } from 'next/server';

// Cheap first gate: no auth cookie, no private pages. The backend still
// enforces real authentication and roles on every API call.
const AUTH_COOKIE = process.env.AUTH_COOKIE_NAME ?? 'token';
const PRIVATE_PREFIXES = ['/feed', '/saved', '/restaurant', '/partner'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isPrivate = PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const hasSession = Boolean(req.cookies.get(AUTH_COOKIE)?.value);

  if (isPrivate && !hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

// /api is excluded on purpose so uploads stream straight through the rewrite.
export const config = {
  matcher: ['/feed/:path*', '/saved/:path*', '/restaurant/:path*', '/partner/:path*'],
};
