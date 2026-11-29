'use client';

import React from 'react';
import { LOGO_SMALL_URL } from '@/lib/constants';
import { TableInfo } from '@/lib/types';
import { Coffee, ShoppingBag, Clock, Wifi, User, ChevronDown, ArrowLeft, Menu as MenuIcon, MessageSquare } from 'lucide-react';

interface HeaderProps {
  currentTable: TableInfo;
  cartCount: number;
  onOpenCart: () => void;
  onOpenTableSelect?: () => void;
  onOpenDrawer: () => void;
  onLogoClick?: () => void;
  showBack?: boolean;
  onBack?: () => void;
  title?: string;
  subtitle?: string;
  currentView?: string;
  onNavigateView?: (view: any) => void;
  onOpenWifi?: () => void;
  onOpenBaristaChat?: () => void;
  hasActiveOrder?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentTable,
  cartCount,
  onOpenCart,
  onOpenTableSelect,
  onOpenDrawer,
  onLogoClick,
  showBack,
  onBack,
  title,
  subtitle,
  currentView = 'menu',
  onNavigateView,
  onOpenWifi,
  onOpenBaristaChat,
  hasActiveOrder = false,
}) => {
  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-[#FAF6F0] border-b border-[#DFCBB5] shadow-xs transition-all">
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-18 sm:h-20 w-full max-w-7xl mx-auto">
        {/* Left Section: Mobile Hamburger/Back + Brand Logo & Table */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Mobile Menu Hamburger */}
          <button
            id="header-menu-btn"
            onClick={onOpenDrawer}
            className="md:hidden w-9 h-9 rounded-2xl flex items-center justify-center text-[#2C1E14] hover:bg-[#EFE5D6] active:scale-95 transition-all shrink-0"
            aria-label="Menu Navigasi"
          >
            <MenuIcon className="w-5 h-5" />
          </button>

          {/* Mobile Back Button */}
          {showBack && (
            <button
              id="header-back-btn"
              onClick={onBack}
              className="w-9 h-9 rounded-2xl flex items-center justify-center text-[#2C1E14] hover:bg-[#EFE5D6] active:scale-95 transition-all shrink-0"
              aria-label="Kembali"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          {/* Brand Logo & Title */}
          <div
            className="flex items-center gap-2.5 cursor-pointer group select-none shrink-0"
            onClick={onLogoClick}
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl overflow-hidden border border-[#C79A4B]/60 shadow-sm shrink-0 bg-[#23170F] group-hover:scale-105 transition-transform">
              <img
                src={LOGO_SMALL_URL}
                alt="Kopi Nyapa Logo"
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <div className="shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-base sm:text-lg text-[#2C1E14] tracking-wide whitespace-nowrap group-hover:text-[#8C6222] transition-colors">
                  Kopi Nyapa
                </span>
                <span className="hidden xl:inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#C79A4B]/20 text-[#8C6222] border border-[#C79A4B]/30 whitespace-nowrap">
                  Artisan Brew
                </span>
              </div>
              <p className="hidden xl:block text-[10px] text-[#8C7662] tracking-wider uppercase font-semibold whitespace-nowrap leading-none mt-0.5">
                Buku Tamu &amp; Pesanan Digital
              </p>
            </div>
          </div>

          {/* Desktop Table Info Pill (Informative Badge, Locked via QR) */}
          <div
            className="hidden xl:flex items-center gap-2 px-3 py-1.5 bg-[#EDE4D5] text-[#2C1E14] rounded-2xl text-xs font-semibold border border-[#DFCBB5] shadow-2xs ml-1 shrink-0 whitespace-nowrap select-none"
            title={`Meja Anda: ${currentTable.name} (${currentTable.floor})`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0 shadow-2xs"></span>
            <span className="font-bold text-[#3D2B1F] whitespace-nowrap">{currentTable.name}</span>
            <span className="text-[#8C7662] whitespace-nowrap">· {currentTable.floor}</span>
          </div>

          <div
            className="hidden md:flex xl:hidden items-center gap-1.5 px-2.5 py-1.5 bg-[#EDE4D5] text-[#2C1E14] rounded-xl text-xs font-bold border border-[#DFCBB5] shrink-0 whitespace-nowrap select-none"
            title={`Meja Anda: ${currentTable.name}`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0"></span>
            <span className="whitespace-nowrap">{currentTable.name}</span>
          </div>
        </div>

        {/* Center Section: Desktop Navigation Links (Clean, No-Wrap) */}
        <nav className="hidden md:flex items-center gap-1 bg-[#EDE4D5]/80 p-1.5 rounded-full border border-[#DFCBB5] shadow-inner shrink-0">
          <button
            onClick={() => onNavigateView && onNavigateView('menu')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
              currentView === 'menu'
                ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-sm'
                : 'text-[#5A4535] hover:bg-[#E5D7C3] hover:text-[#2C1E14]'
            }`}
          >
            <Coffee className="w-3.5 h-3.5 shrink-0" />
            <span className="whitespace-nowrap">Katalog Menu</span>
          </button>

          <button
            onClick={() => {
              if (!hasActiveOrder) {
                alert('Tidak ada pesanan yang sedang diproses. Silakan pilih menu dan pesan terlebih dahulu.');
                return;
              }
              onNavigateView && onNavigateView('confirmed');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all relative ${
              currentView === 'confirmed'
                ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-sm'
                : 'text-[#5A4535] hover:bg-[#E5D7C3] hover:text-[#2C1E14]'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span className="whitespace-nowrap">Status Seduh</span>
            {hasActiveOrder && (
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C79A4B]"></span>
              </span>
            )}
          </button>

          <button
            onClick={() => onNavigateView && onNavigateView('cart')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
              currentView === 'cart' || currentView === 'payment'
                ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-sm'
                : 'text-[#5A4535] hover:bg-[#E5D7C3] hover:text-[#2C1E14]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span className="whitespace-nowrap">Keranjang ({cartCount})</span>
          </button>

          <button
            onClick={() => onNavigateView && onNavigateView('profile')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
              currentView === 'profile'
                ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-sm'
                : 'text-[#5A4535] hover:bg-[#E5D7C3] hover:text-[#2C1E14]'
            }`}
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="whitespace-nowrap">Riwayat</span>
          </button>

          {onOpenWifi && (
            <button
              onClick={onOpenWifi}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 text-[#8C6222] hover:bg-[#E5D7C3] transition-all"
              title="Akses Wi-Fi Kedai"
            >
              <Wifi className="w-3.5 h-3.5 text-[#C79A4B] shrink-0" />
              <span className="whitespace-nowrap">Wi-Fi</span>
            </button>
          )}

          {onOpenBaristaChat && (
            <button
              onClick={onOpenBaristaChat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 text-[#8C6222] hover:bg-[#E5D7C3] transition-all"
              title="Tanya Barista Kopi Nyapa"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#C79A4B] shrink-0" />
              <span className="whitespace-nowrap">Tanya Barista</span>
            </button>
          )}
        </nav>

        {/* Right Section: Desktop Cart Button & Mobile Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Desktop Cart Action Button (Sesuai Desain Tangkapan Layar) */}
          <button
            onClick={onOpenCart}
            className="hidden md:flex items-center gap-2 px-4 py-2 bg-[#2C1E14] hover:bg-[#3D2B1F] text-[#F7F1E8] rounded-2xl text-xs font-bold shadow-sm transition-all active:scale-95 shrink-0 whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-[#C79A4B] shrink-0" />
            <span className="whitespace-nowrap">
              {cartCount > 0 ? `${cartCount} Pesanan` : 'Keranjang'}
            </span>
          </button>

          {/* Mobile Barista Chat Icon Button */}
          {onOpenBaristaChat && (
            <button
              onClick={onOpenBaristaChat}
              className="md:hidden w-9 h-9 rounded-2xl flex items-center justify-center text-[#2C1E14] hover:bg-[#EFE5D6] active:scale-95 transition-all relative shrink-0"
              aria-label="Tanya Barista"
              title="Tanya Barista"
            >
              <MessageSquare className="w-4.5 h-4.5 text-[#8C6222]" />
            </button>
          )}

          {/* Mobile Table Badge */}
          <button
            id="header-table-badge"
            onClick={onOpenTableSelect}
            className="md:hidden flex items-center gap-1.5 px-2.5 py-1 bg-[#EFE5D6] hover:bg-[#E8DCCB] text-[#2C1E14] rounded-full text-[11px] font-semibold tracking-wide border border-[#DFCBB5] transition-colors shrink-0 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[14px] text-[#C79A4B]">location_on</span>
            <span className="truncate max-w-[85px]">{currentTable.name}</span>
          </button>
        </div>
      </div>
    </header>
  );
};