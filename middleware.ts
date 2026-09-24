import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'senyap_session_id';

// Middleware ini menggantikan updateSession (auth) yang lama. Tugasnya
// cuma satu: pastikan setiap pengunjung baru punya session_id di cookie
// (pengganti user login) SEBELUM request sampai ke Server Component,
// karena hanya middleware/route handler yang boleh menulis cookie.
export function middleware(request: NextRequest) {
  const existing = request.cookies.get(SESSION_COOKIE)?.value;
  if (existing) {
    return NextResponse.next();
  }

  const newId = crypto.randomUUID();

  // Tempel juga ke request yang sedang berjalan, supaya page.tsx yang
  // dirender di request YANG SAMA ini langsung bisa baca session_id-nya
  // (bukan baru muncul di request berikutnya).
  request.cookies.set(SESSION_COOKIE, newId);
  const response = NextResponse.next({ request: { headers: request.headers } });

  response.cookies.set(SESSION_COOKIE, newId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24, // 1 hari, cukup untuk satu kunjungan dine-in
  });

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};