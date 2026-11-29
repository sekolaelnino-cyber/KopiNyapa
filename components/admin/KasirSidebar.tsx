'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const NAV_ITEMS = [
  { href: '/kasir', label: 'Antrean Pesanan', icon: 'receipt_long' },
  { href: '/kasir/pembayaran', label: 'Pembayaran', icon: 'payments' },
];

export function KasirSidebar({ staffName }: { staffName: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      if (process.env.NEXT_PUBLIC_DATABASE_PROVIDER === 'mysql') {
        await fetch('/api/staff/logout', { method: 'POST' });
      } else {
        const supabase = createClient();
        await supabase.auth.signOut();
      }
    } catch {}
    router.push('/staff/login');
    router.refresh();
  };

  return (
    <aside className="w-56 bg-[#3d2b1f] text-[#f7f1e8] flex flex-col shrink-0">
      <div className="px-5 py-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full overflow-hidden border border-[#c79a4b]/50 flex items-center justify-center shadow-md shrink-0 bg-[#23170F]">
          <img
            src="/images/logo.png"
            alt="Kopi Nyapa Logo"
            className="w-full h-full object-cover scale-110"
          />
        </div>
        <div>
          <h1 className="font-headline text-lg font-semibold leading-tight">Kopi Nyapa</h1>
          <p className="text-[10px] uppercase tracking-widest text-[#c79a4b] mt-0.5">
            Sistem Kasir
          </p>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-full text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#c79a4b] text-[#3d2b1f]'
                  : 'text-[#f0e4d3] hover:bg-white/10'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-white/10">
        <p className="text-xs text-[#f0e4d3] mb-2">{staffName}</p>
        <button
          onClick={handleLogout}
          className="text-xs text-[#c79a4b] font-semibold hover:underline"
        >
          Keluar
        </button>
      </div>
    </aside>
  );
}