import { NextResponse, type NextRequest } from 'next/server';
import {
  verifySignedToken,
  STAFF_SESSION_COOKIE,
  CUSTOMER_SESSION_COOKIE,
} from '@/lib/auth-session';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ---------------------------------------------------------------------------
  // 1. SESSION PELANGGAN (Dine-in / Walk-in Cart & Meja)
  // ---------------------------------------------------------------------------
  let response = NextResponse.next({ request: { headers: request.headers } });
  const existingCustomerSession = request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value;

  if (!existingCustomerSession) {
    const newId = crypto.randomUUID();
    request.cookies.set(CUSTOMER_SESSION_COOKIE, newId);
    response = NextResponse.next({ request: { headers: request.headers } });
    response.cookies.set(CUSTOMER_SESSION_COOKIE, newId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24, // 1 hari, cukup untuk kunjungan pelanggan
    });
  }

  // ---------------------------------------------------------------------------
  // 2. PENGECEKAN HALAMAN LOGIN STAF (/staff/login)
  // Jika sudah login dengan session valid, langsung arahkan ke Dashboard
  // ---------------------------------------------------------------------------
  const staffCookie = request.cookies.get(STAFF_SESSION_COOKIE)?.value;
  const staffSession = await verifySignedToken(staffCookie);

  if (pathname === '/staff/login' || pathname === '/staff/login/') {
    if (staffSession) {
      const target = staffSession.role.toLowerCase() === 'kasir' ? '/kasir' : '/admin';
      return NextResponse.redirect(new URL(target, request.url));
    }
    // Jika belum login, teruskan ke halaman login
    addSecurityHeaders(response);
    return response;
  }

  // ---------------------------------------------------------------------------
  // 3. PROTEKSI RUTE ADMIN & KASIR (Route Guarding & RBAC)
  // Mencegah akses tanpa login atau dengan cookie palsu/manipulasi
  // ---------------------------------------------------------------------------
  const isAdminRoute = pathname.startsWith('/admin');
  const isKasirRoute = pathname.startsWith('/kasir');

  if (isAdminRoute || isKasirRoute) {
    // Jika tidak ada session atau session tidak valid / tanda tangan palsu / kedaluwarsa:
    if (!staffSession) {
      const loginUrl = new URL('/staff/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      const redirectResponse = NextResponse.redirect(loginUrl);

      // Bersihkan cookie palsu/kedaluwarsa jika ada
      if (staffCookie) {
        redirectResponse.cookies.set(STAFF_SESSION_COOKIE, '', {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          path: '/',
          maxAge: 0,
        });
      }
      return redirectResponse;
    }

    // Role-based Access Control (RBAC):
    // Jika role staf adalah 'kasir' dan mencoba membuka halaman '/admin', arahkan ke '/kasir'
    if (isAdminRoute && staffSession.role.toLowerCase() === 'kasir') {
      return NextResponse.redirect(new URL('/kasir', request.url));
    }
  }

  // ---------------------------------------------------------------------------
  // 4. HEADER KEAMANAN HTTP STANDAR
  // ---------------------------------------------------------------------------
  addSecurityHeaders(response);
  return response;
}

/**
 * Memasang security headers penting untuk pertahanan website
 */
function addSecurityHeaders(res: NextResponse) {
  res.headers.set('X-Frame-Options', 'DENY'); // Cegah Clickjacking
  res.headers.set('X-Content-Type-Options', 'nosniff'); // Cegah MIME Sniffing
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('X-XSS-Protection', '1; mode=block');
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
