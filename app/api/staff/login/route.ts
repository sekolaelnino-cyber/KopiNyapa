import { NextResponse, type NextRequest } from 'next/server';
import { staffLoginMysql } from '@/lib/mysql/queries';
import { createSignedToken, STAFF_SESSION_COOKIE } from '@/lib/auth-session';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email dan password wajib diisi' },
        { status: 400 }
      );
    }

    const res = await staffLoginMysql(email, password);
    if (!res.success || !res.staff) {
      return NextResponse.json(
        { success: false, error: res.error || 'Email atau password salah' },
        { status: 401 }
      );
    }

    // Buat token session ber-tanda tangan kriptografis HMAC-SHA256 (masa aktif 12 jam)
    const token = await createSignedToken(res.staff, 60 * 60 * 12);

    const response = NextResponse.json({ success: true, staff: res.staff });

    // Set cookie aman: HttpOnly (anti-XSS), SameSite=Lax (anti-CSRF), Path=/
    response.cookies.set(STAFF_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 12, // 12 jam
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Terjadi kesalahan server saat login' },
      { status: 500 }
    );
  }
}
