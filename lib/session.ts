import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'senyap_session_id';

// HANYA membaca session_id dari cookie. Cookie-nya sendiri dibuat/di-set
// oleh middleware.ts (yang memang boleh menulis cookie), bukan di sini —
// Next.js melarang menulis cookie langsung di dalam Server Component
// biasa seperti page.tsx.
export async function getSessionId(): Promise<string> {
  const cookieStore = await cookies();
  const value = cookieStore.get(SESSION_COOKIE)?.value;

  // Jaring pengaman: harusnya middleware sudah selalu mengisi cookie ini
  // sebelum request sampai ke sini. Kalau ternyata kosong, buat id
  // sementara supaya halaman tidak crash (meski tidak akan tersimpan
  // permanen tanpa middleware).
  return value ?? crypto.randomUUID();
}