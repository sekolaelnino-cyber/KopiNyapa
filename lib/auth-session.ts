import { type NextRequest } from 'next/server';

export const STAFF_SESSION_COOKIE = 'senyap_staff_session';
export const CUSTOMER_SESSION_COOKIE = 'senyap_session_id';

const DEFAULT_SECRET = 'kopi-nyapa-ultra-secure-hmac-sha256-secret-token-key-2026-v1';

export interface StaffSessionData {
  id: string;
  name: string;
  email: string;
  role: string;
  exp: number; // Unix timestamp dalam milidetik (kedaluwarsa)
  iat: number; // Unix timestamp dibuat
}

function getSecretKey(): string {
  return process.env.SESSION_SECRET || DEFAULT_SECRET;
}

/**
 * Base64URL encoder yang kompatibel dengan Next.js Edge Runtime & Node.js
 */
function base64UrlEncode(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Base64URL decoder yang kompatibel dengan Next.js Edge Runtime & Node.js
 */
function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Membuat HMAC-SHA256 signature menggunakan Web Crypto API (standar W3C/Edge/Node)
 */
async function hmacSha256(data: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signatureBytes = await crypto.subtle.sign(
    'HMAC',
    cryptoKey,
    encoder.encode(data)
  );
  const signatureArray = Array.from(new Uint8Array(signatureBytes));
  const binary = signatureArray.map((b) => String.fromCharCode(b)).join('');
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Constant-time comparison untuk mencegah Timing Attacks saat membandingkan signature
 */
function timingSafeMatch(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Membuat token session staf yang ditandatangani secara kriptografis (HMAC-SHA256).
 * Mencegah manipulasi peran (privilege escalation) & pemalsuan cookie.
 * @param staff Objek staf { id, name, email, role }
 * @param maxAgeSeconds Durasi masa aktif session dalam detik (default 12 jam)
 */
export async function createSignedToken(
  staff: { id: string; name: string; email: string; role: string },
  maxAgeSeconds: number = 60 * 60 * 12
): Promise<string> {
  const iat = Date.now();
  const exp = iat + maxAgeSeconds * 1000;
  const payload: StaffSessionData = {
    id: staff.id,
    name: staff.name,
    email: staff.email,
    role: staff.role,
    exp,
    iat,
  };

  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = await hmacSha256(encodedPayload, getSecretKey());
  return `${encodedPayload}.${signature}`;
}

/**
 * Memverifikasi integritas, keaslian tanda tangan, dan masa kedaluwarsa token session staf.
 * Mengembalikan data staf jika sah, atau null jika dipalsukan, dirusak, atau kedaluwarsa.
 */
export async function verifySignedToken(
  token: string | undefined | null
): Promise<StaffSessionData | null> {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSignature = await hmacSha256(encodedPayload, getSecretKey());
  if (!timingSafeMatch(signature, expectedSignature)) {
    // Tanda tangan tidak cocok -> Token dimanipulasi atau dipalsukan!
    return null;
  }

  try {
    const jsonStr = base64UrlDecode(encodedPayload);
    const data = JSON.parse(jsonStr) as StaffSessionData;

    // Validasi data minimum & exp
    if (!data.id || !data.role || typeof data.exp !== 'number') {
      return null;
    }

    if (Date.now() > data.exp) {
      // Session sudah kedaluwarsa
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

/**
 * Helper untuk Server Components membaca dan memverifikasi session staf dari cookies()
 */
export async function getStaffSession(): Promise<StaffSessionData | null> {
  try {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();
    const token = cookieStore.get(STAFF_SESSION_COOKIE)?.value;
    return await verifySignedToken(token);
  } catch {
    return null;
  }
}

/**
 * Helper untuk API Route Handlers memverifikasi token staf dari NextRequest
 */
export async function verifyStaffAuthFromRequest(
  req: NextRequest
): Promise<StaffSessionData | null> {
  const token = req.cookies.get(STAFF_SESSION_COOKIE)?.value;
  return verifySignedToken(token);
}
