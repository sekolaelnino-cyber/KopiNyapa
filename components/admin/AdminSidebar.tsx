'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ReceiptText,
  MessageSquare,
  Coffee,
  Armchair,
  BarChart3,
  Settings,
  LogOut,
  Loader2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/pesanan', label: 'Pesanan', icon: ReceiptText },
  { href: '/admin/chat', label: 'Chat Barista', icon: MessageSquare },
  { href: '/admin/menu', label: 'Menu', icon: Coffee },
  { href: '/admin/meja', label: 'Meja', icon: Armchair },
  { href: '/admin/laporan', label: 'Laporan', icon: BarChart3 },
  { href: '/admin/pengaturan', label: 'Pengaturan', icon: Settings },
];

export function AdminSidebar({ staffName = 'Barista Arya' }: { staffName?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  // Reset pending state when pathname updates
  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      if (process.env.NEXT_PUBLIC_DATABASE_PROVIDER === 'mysql') {
        await fetch('/api/staff/logout', { method: 'POST' });
      } else {
        const supabase = createClient();
        await supabase.auth.signOut();
      }
    } catch {
      // ignore
    }
    router.push('/staff/login');
    router.refresh();
  };

  return (
    <aside className="w-64 bg-[#23170F] text-[#F7F1E8] flex flex-col shrink-0 h-screen sticky top-0 z-40 border-r border-[#38271C] select-none overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      {/* Brand Header */}
      <div className="px-6 pt-7 pb-6 shrink-0">
        <div className="flex items-center gap-3">
          {/* Logo image */}
          <div className="w-11 h-11 rounded-full overflow-hidden border border-[#C79A4B]/50 flex items-center justify-center shadow-md shrink-0 bg-[#23170F]">
            <img
              src="/images/logo.png"
              alt="Kopi Nyapa Logo"
              className="w-full h-full object-cover scale-110"
            />
          </div>
          <div>
            <h1 className="font-serif text-lg font-bold tracking-tight text-[#F7F1E8] leading-tight">
              Kopi Nyapa
            </h1>
            <p className="text-[9px] uppercase tracking-wider text-[#C79A4B] font-semibold mt-0.5">
              Admin &amp; Kasir
            </p>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 space-y-1.5 mt-2">
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/admin' && pathname.startsWith(item.href));
          const isPending = pendingHref === item.href && !isActive;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={() => {
                if (!isActive) setPendingHref(item.href);
              }}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-[#C79A4B] text-[#2C1E14] shadow-md font-bold'
                  : 'text-[#D5C2B1] hover:bg-[#2F1F15] hover:text-[#F7F1E8]'
              }`}
            >
              <Icon
                className={`w-4 h-4 transition-colors ${
                  isActive
                    ? 'text-[#2C1E14]'
                    : 'text-[#A08875] group-hover:text-[#F7F1E8]'
                }`}
              />
              <span className="tracking-wide">{item.label}</span>
              {isActive && (
                <span className="ml-auto w-2 h-2 rounded-full bg-[#2C1E14]"></span>
              )}
              {isPending && (
                <Loader2 className="ml-auto w-3.5 h-3.5 text-[#C79A4B] animate-spin" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Staff footer */}
      <div className="px-6 py-4 border-t border-[#342318] flex items-center justify-between shrink-0 mt-auto">
        <div className="truncate pr-2">
          <p className="text-xs font-medium text-[#F7F1E8] truncate">{staffName}</p>
          <p className="text-[10px] text-[#A08875]">Online di Kedai</p>
        </div>
        <button
          onClick={handleLogout}
          title="Keluar"
          className="p-1.5 rounded-xl hover:bg-[#342318] text-[#C79A4B] hover:text-[#E2B76D] transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
