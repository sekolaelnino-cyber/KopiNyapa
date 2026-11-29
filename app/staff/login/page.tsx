'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function StaffLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (process.env.NEXT_PUBLIC_DATABASE_PROVIDER === 'mysql') {
      try {
        const res = await fetch('/api/staff/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!data.success) {
          setError(data.error || 'Email atau password salah.');
          setLoading(false);
          return;
        }
        const redirect = searchParams.get('redirect') || '/admin';
        router.push(redirect);
        router.refresh();
        return;
      } catch (err: any) {
        setError(err?.message || 'Gagal terhubung ke server');
        setLoading(false);
        return;
      }
    }

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError('Email atau password salah.');
        setLoading(false);
        return;
      }

      const redirect = searchParams.get('redirect') || '/admin';
      router.push(redirect);
      router.refresh();
    } catch {
      setError('Gagal masuk. Periksa koneksi Supabase.');
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleLogin}
      className="w-full max-w-sm bg-[#f0e4d3] rounded-2xl p-8 border border-[#e0d3c0] flex flex-col items-center"
    >
      <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#c79a4b] shadow-md mb-3 bg-[#23170F]">
        <img
          src="/images/logo.png"
          alt="Kopi Nyapa Logo"
          className="w-full h-full object-cover scale-110"
        />
      </div>
      <h1 className="font-headline text-2xl font-semibold text-[#3d2b1f] text-center mb-1">
        Kopi Nyapa
      </h1>
      <p className="text-xs uppercase tracking-widest text-[#c79a4b] text-center mb-6">
        Admin &amp; Kasir
      </p>

      <label className="block text-xs font-semibold text-[#3d2b1f] mb-1.5">Email</label>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="w-full mb-4 h-11 px-4 rounded-full border border-[#e0d3c0] bg-[#f7f1e8] text-sm text-[#3d2b1f] outline-none focus:border-[#c79a4b]"
      />

      <label className="block text-xs font-semibold text-[#3d2b1f] mb-1.5">Password</label>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        className="w-full mb-5 h-11 px-4 rounded-full border border-[#e0d3c0] bg-[#f7f1e8] text-sm text-[#3d2b1f] outline-none focus:border-[#c79a4b]"
      />

      {error && <p className="text-xs text-red-700 mb-4 text-center">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-full bg-[#3d2b1f] text-[#f7f1e8] font-semibold text-sm disabled:opacity-60"
      >
        {loading ? 'Memproses...' : 'Masuk'}
      </button>
    </form>
  );
}

export default function StaffLoginPage() {
  return (
    <div className="min-h-screen bg-[#f7f1e8] flex items-center justify-center px-5">
      <Suspense fallback={<div className="text-[#3d2b1f] text-sm">Memuat...</div>}>
        <StaffLoginForm />
      </Suspense>
    </div>
  );
}