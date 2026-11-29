import { NextResponse } from 'next/server';
import { CUSTOMER_SESSION_COOKIE } from '@/lib/auth-session';

export async function POST() {
  // Generate a brand new safe UUID to completely decouple from previous orders
  const newSessionId = crypto.randomUUID();
  const response = NextResponse.json({ success: true, sessionId: newSessionId });

  response.cookies.set(CUSTOMER_SESSION_COOKIE, newSessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24, // 1 hari
  });

  return response;
}
