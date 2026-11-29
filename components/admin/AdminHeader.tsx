'use client';

import { useState } from 'react';
import { Search, ChevronDown, User, LogOut, Coffee, MessageSquare } from 'lucide-react';
import Link from 'next/link';

interface AdminHeaderProps {
  staffName?: string;
  staffRole?: string;
  onSearch?: (query: string) => void;
}

export function AdminHeader({
  staffName = 'Barista Arya',
  staffRole = 'Head Bar & Kasir',
  onSearch,
}: AdminHeaderProps) {
  const [searchValue, setSearchValue] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchValue(val);
    if (onSearch) onSearch(val);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-8 py-3.5 bg-[#FAF6F0]/90 backdrop-blur-md border-b border-[#E6DCCE] transition-all">
      {/* Left: Search Bar */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C7662]" />
          <input
            type="text"
            value={searchValue}
            onChange={handleSearchChange}
            placeholder="Cari transaksi, meja, atau menu..."
            className="w-full pl-11 pr-4 py-2 text-xs md:text-sm rounded-full bg-[#EDE3D4]/70 border border-[#DFCBB5] text-[#3D2B1F] placeholder:text-[#9E8C79] focus:outline-none focus:ring-2 focus:ring-[#C79A4B]/40 focus:bg-white transition-all shadow-inner"
          />
        </div>
      </div>

      {/* Right: Barista Profile Badge & Chat Shortcut */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/chat"
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EDE4D5] hover:bg-[#DFCBB5] text-[#302116] text-xs font-semibold border border-[#DECDB8] transition-all shadow-2xs"
          title="Buka Live Chat Barista"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
          </span>
          <MessageSquare className="w-3.5 h-3.5 text-[#C79A4B]" />
          <span className="hidden sm:inline">Live Chat Meja</span>
        </Link>

        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-3 pl-2 pr-3 py-1 rounded-full hover:bg-[#EDE3D4] transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-full bg-[#3D2B1F] text-[#F7F1E8] flex items-center justify-center font-serif font-semibold text-sm border-2 border-[#C79A4B] shadow-sm">
              <User className="w-4 h-4 text-[#F7F1E8]" />
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-[#3D2B1F] leading-tight group-hover:text-[#21150D]">
                {staffName}
              </p>
              <p className="text-[10px] text-[#7A6A5B] leading-tight">
                {staffRole}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#7A6A5B] group-hover:text-[#3D2B1F] transition-transform" />
          </button>

          {/* Profile Menu Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-[#FDFBF7] border border-[#E2D5C3] shadow-xl p-2 z-50 text-xs">
              <div className="px-3 py-2 border-b border-[#EADFCF] mb-1">
                <p className="font-semibold text-[#3D2B1F]">{staffName}</p>
                <p className="text-[10px] text-[#7A6A5B]">{staffRole}</p>
              </div>
              <Link
                href="/admin/kasir"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-[#3D2B1F] hover:bg-[#F2E7D8] transition-colors"
              >
                <Coffee className="w-3.5 h-3.5 text-[#C79A4B]" />
                <span>Mode Kasir Langsung</span>
              </Link>
              <Link
                href="/admin/pengaturan"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-[#3D2B1F] hover:bg-[#F2E7D8] transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#7A6A5B]" />
                <span>Profil &amp; Shift Barista</span>
              </Link>
              <Link
                href="/staff/login"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-rose-700 hover:bg-rose-50 transition-colors mt-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar dari Admin</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
