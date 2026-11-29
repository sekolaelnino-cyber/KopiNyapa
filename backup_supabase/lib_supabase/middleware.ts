import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';

const SESSION_COOKIE = 'senyap_session_id';

export async function middleware(request: NextRequest) {
  // --- 1. Session_id untuk PELANGGAN (tanpa login), berlaku semua rute ---
  let response = NextResponse.next({ request: { headers: request.headers } });
  const existingSession = request.cookies.get(SESSION_COOKIE)?.value;

  if (!existingSession) {
    const newId = crypto.randomUUID();
    request.cookies.set(SESSION_COOKIE, newId);
    response = NextResponse.next({ request: { headers: request.headers } });
    response.cookies.set(SESSION_COOKIE, newId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24,
    });
  }

  // --- 2. Proteksi khusus untuk /admin dan /kasir: wajib login staf ---
  const isStaffRoute =
    request.nextUrl.pathname.startsWith('/admin') ||
    request.nextUrl.pathname.startsWith('/kasir');

  if (isStaffRoute) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (
            cookiesToSet: { name: string; value: string; options: CookieOptions }[]
          ) => {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request: { headers: request.headers } });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const loginUrl = new URL('/staff/login', request.url);
      loginUrl.searchParams.set('redirect', request.nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Cek role: /admin hanya untuk role admin, /kasir untuk admin & kasir
    const { data: staff } = await supabase
      .from('staff')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!staff) {
      return NextResponse.redirect(new URL('/staff/login', request.url));
    }

    if (request.nextUrl.pathname.startsWith('/admin') && staff.role !== 'admin') {
      // Kasir yang coba akses /admin dilempar balik ke /kasir
      return NextResponse.redirect(new URL('/kasir', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};