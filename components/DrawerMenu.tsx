'use client';

import React from 'react';
import { TableInfo } from '@/lib/types';
import {
  Coffee,
  Hourglass,
  ShoppingBag,
  MessageSquare,
  Wifi,
  MapPin,
  X,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

interface DrawerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  currentTable: TableInfo;
  onNavigate: (tab: 'home' | 'menu' | 'orders' | 'brew') => void;
  onOpenTableSelect?: () => void;
  onOpenWifiModal: () => void;
  onOpenBaristaChat: () => void;
  cartCount?: number;
  hasActiveOrder?: boolean;
  activeView?: string;
  userEmail?: string;
  onSignOut?: () => void;
  onSessionReset?: () => void;
}

export const DrawerMenu: React.FC<DrawerMenuProps> = ({
  isOpen,
  onClose,
  currentTable,
  onNavigate,
  onOpenTableSelect,
  onOpenWifiModal,
  onOpenBaristaChat,
  cartCount = 0,
  hasActiveOrder = false,
  activeView = 'menu',
  userEmail,
  onSignOut,
  onSessionReset,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#23170F]/70 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-[85%] max-w-xs bg-[#FAF6F0] h-full shadow-2xl flex flex-col justify-between p-5 border-r border-[#E8DFD4] animate-slide-right overflow-y-auto text-[#2C1E14]">
        <div>
          {/* Brand header */}
          <div className="flex items-center justify-between pb-5 border-b border-[#E8DFD4]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden shadow-sm border border-[#C79A4B]/50 bg-[#23170F] shrink-0">
                <img src="/images/logo.png" alt="Kopi Nyapa" className="w-full h-full object-cover scale-110" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-base text-[#2C1E14] tracking-tight">
                  KOPI NYAPA
                </h2>
                <p className="text-[10px] text-[#C79A4B] uppercase tracking-widest font-semibold">
                  Kedai Kopi Nyapa
                </p>
              </div>
            </div>
            <button
              id="drawer-close-btn"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#EFE5D6] hover:bg-[#E2D4C3] flex items-center justify-center text-[#7A6A5B] transition-colors"
              aria-label="Tutup Menu"
            >
              <X className="w-4 h-4 text-[#2C1E14]" />
            </button>
          </div>

          {/* Current Table Widget */}
          <div className="my-4 p-3.5 bg-[#FFFDF9] rounded-2xl border border-[#E8DFD4] shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EDE4D5] flex items-center justify-center text-[#C79A4B]">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[9px] text-[#8C7662] uppercase font-bold tracking-wider">
                  POSISI MEJA ANDA
                </p>
                <p className="font-bold text-xs text-[#2C1E14]">
                  {currentTable.name} <span className="font-normal text-[10px] text-[#7A6A5B]">({currentTable.floor})</span>
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold">
              Terhubung QR
            </span>
          </div>

          {/* Navigation Section */}
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#8C7662] px-2 mb-2">
              Navigasi Menu
            </p>

            {/* 1. Menu */}
            <button
              id="drawer-nav-menu"
              onClick={() => {
                onNavigate('menu');
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
                activeView === 'menu'
                  ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-sm'
                  : 'text-[#2C1E14] hover:bg-[#EFE5D6]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Coffee className={`w-4 h-4 ${activeView === 'menu' ? 'text-[#C79A4B]' : 'text-[#8C6222]'}`} />
                <span>Katalog Menu &amp; Seduhan</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>

            {/* 2. Live Brewing Tracker (Brew) */}
            <button
              id="drawer-nav-brew"
              onClick={() => {
                if (!hasActiveOrder) {
                  alert('Tidak ada pesanan yang sedang diproses saat ini. Silakan pesan menu terlebih dahulu.');
                  return;
                }
                onNavigate('brew');
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
                activeView === 'confirmed'
                  ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-sm'
                  : 'text-[#2C1E14] hover:bg-[#EFE5D6]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Hourglass className={`w-4 h-4 ${activeView === 'confirmed' ? 'text-[#C79A4B]' : 'text-[#8C6222]'}`} />
                <span>Pelacak Seduh (Live)</span>
              </div>
              <div className="flex items-center gap-1.5">
                {hasActiveOrder ? (
                  <span className="text-[9px] uppercase px-2 py-0.5 rounded-full bg-[#C79A4B] text-[#2C1E14] font-bold animate-pulse">
                    Proses
                  </span>
                ) : (
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#EDE4D5] text-[#8C7662] font-semibold">
                    Kosong
                  </span>
                )}
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </div>
            </button>

            {/* 3. Cart / Bag */}
            <button
              id="drawer-nav-bag"
              onClick={() => {
                onNavigate('orders');
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
                activeView === 'cart'
                  ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-sm'
                  : 'text-[#2C1E14] hover:bg-[#EFE5D6]'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className={`w-4 h-4 ${activeView === 'cart' ? 'text-[#C79A4B]' : 'text-[#8C6222]'}`} />
                <span>Keranjang Pesanan</span>
              </div>
              <div className="flex items-center gap-1.5">
                {cartCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-[#C79A4B] text-[#2C1E14] flex items-center justify-center text-[10px] font-bold">
                    {cartCount}
                  </span>
                )}
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </div>
            </button>
          </div>

          {/* Hospitality & Amenities Section */}
          <div className="pt-4 mt-3 border-t border-[#E8DFD4] space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#8C7662] px-2 mb-2">
              Layanan &amp; Fasilitas
            </p>

            <button
              id="drawer-chat-barista"
              onClick={() => {
                onClose();
                onOpenBaristaChat();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#2C1E14] hover:bg-[#EFE5D6] transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-[#8C6222]" />
                <span>Panggil / Chat Barista</span>
              </div>
              <span className="text-[10px] text-[#C79A4B] font-bold">Online</span>
            </button>

            <button
              id="drawer-wifi"
              onClick={() => {
                onClose();
                onOpenWifiModal();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#2C1E14] hover:bg-[#EFE5D6] transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <Wifi className="w-4 h-4 text-[#8C6222]" />
                <span>Password Wi-Fi Kedai</span>
              </div>
              <span className="text-[10px] text-emerald-700 font-bold">Gratis</span>
            </button>

            {onSessionReset && (
              <button
                id="drawer-session-reset"
                onClick={() => {
                  onClose();
                  if (confirm('Apakah Anda ingin mengakhiri sesi meja ini? Sesi akan di-reset dan Anda perlu memindai ulang barcode QR meja jika ingin memesan lagi.')) {
                    onSessionReset();
                  }
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-rose-800 hover:bg-rose-50 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <RotateCcw className="w-4 h-4 text-rose-600" />
                  <span>Akhiri Sesi Meja (Keluar)</span>
                </div>
                <span className="text-[10px] text-rose-700 font-bold bg-rose-100 px-2 py-0.5 rounded-full">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Footer philosophy */}
        <div className="pt-4 border-t border-[#E8DFD4] space-y-2 text-center">
          <p className="text-[10px] text-[#8C7662] italic">
            &ldquo;Kenyamanan Dalam Setiap Tegukan.&rdquo;
          </p>
          <div className="flex items-center justify-center gap-2 pt-1 text-[10px] text-[#7A6A5B]">
            <a
              href="/staff/login"
              className="hover:text-[#2C1E14] hover:underline"
              onClick={onClose}
            >
              Portal Barista &amp; Kasir →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};