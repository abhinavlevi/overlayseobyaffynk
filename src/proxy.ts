import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/studio',
  '/tools',
  '/tool',
  '/analyzer',
  '/audit',
  '/reports',
  '/monitoring',
  '/integrations',
  '/billing',
  '/onboarding',
  '/settings',
  '/account',
];

const AUTH_PAGES = ['/login', '/signup', '/forgot-password'];

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const isAuthPage = AUTH_PAGES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const requestId = request.headers.get('x-request-id') || crypto.randomUUID();

  if (!url || !key) {
    if (isProtected) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/login';
      loginUrl.searchParams.set('next', `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtected && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    const intended = `${pathname}${request.nextUrl.search}`;
    loginUrl.searchParams.set('next', intended);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && user) {
    const rawNext = request.nextUrl.searchParams.get('next') || '/dashboard';
    const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';
    return NextResponse.redirect(new URL(safeNext, request.url));
  }

  if (isProtected) {
    response.headers.set('Cache-Control', 'private, no-store, max-age=0');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  response.headers.set('x-request-id', requestId);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return response;
}

export const config = {
  matcher: [
    '/login',
    '/signup',
    '/forgot-password',
    '/dashboard/:path*',
    '/studio/:path*',
    '/tools/:path*',
    '/tool/:path*',
    '/analyzer/:path*',
    '/audit/:path*',
    '/reports/:path*',
    '/monitoring/:path*',
    '/integrations/:path*',
    '/billing/:path*',
    '/onboarding/:path*',
    '/settings/:path*',
    '/account/:path*',
  ],
};
