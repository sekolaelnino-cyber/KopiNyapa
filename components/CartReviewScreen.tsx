'use client';

import React, { useState, useRef } from 'react';
import { CartItem, MenuItem } from '@/lib/types';
import { ChevronLeft, Plus, Trash2, ArrowRight, ShoppingBag, User, AlertCircle, Coffee, MapPin, CheckCircle2 } from 'lucide-react';

interface CartReviewScreenProps {
  menuItems: MenuItem[];
  cartItems: CartItem[];
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedToPayment: () => void;
  onAddUpsellItem: (menuItem: MenuItem) => void;
  appliedPromo: { code: string; discountPercent: number; discountFixed: number } | null;
  onApplyPromo: (code: string) => boolean;
  onRemovePromo: () => void;
  onBackToMenu: () => void;
  tableName?: string;
  customerName: string;
  onCustomerNameChange: (name: string) => void;
  deliveryOption?: 'pickup' | 'delivery';
  onDeliveryOptionChange?: (option: 'pickup' | 'delivery') => void;
}

export const CartReviewScreen: React.FC<CartReviewScreenProps> = ({
  menuItems,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToPayment,
  onAddUpsellItem,
  onBackToMenu,
  tableName = 'Meja 04',
  customerName,
  onCustomerNameChange,
  deliveryOption = 'delivery',
  onDeliveryOptionChange,
}) => {
  const [nameError, setNameError] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const handleProceed = () => {
    if (!customerName || !customerName.trim()) {
      setNameError(true);
      nameInputRef.current?.focus();
      return;
    }
    setNameError(false);
    onProceedToPayment();
  };
  // Candidate upsell snacks matching mockup: Earl Grey Scone, Kyoto Cold Brew, Piccolo
  const upsellItems = menuItems.filter(
    (m) =>
      (m.name.toLowerCase().includes('croissant') ||
        m.name.toLowerCase().includes('cookie') ||
        m.name.toLowerCase().includes('scone') ||
        m.name.toLowerCase().includes('cold brew') ||
        m.name.toLowerCase().includes('piccolo')) &&
      !cartItems.some((ci) => ci.menuItem.id === m.id)
  ).slice(0, 4);

  // Calculations
  const subtotal = cartItems.reduce((acc, item) => acc + item.itemTotal, 0);
  const tax = Math.round(subtotal * 0.1);
  const deliveryFee = 0;
  const total = subtotal + tax;
  const totalItemsCount = cartItems.reduce((sum, ci) => sum + ci.quantity, 0);

  if (cartItems.length === 0) {
    return (
      <div className="pt-28 pb-32 px-5 max-w-md md:max-w-xl mx-auto text-center min-h-[70vh] flex flex-col items-center justify-center text-[#2C1E14]">
        <div className="w-24 h-24 rounded-full bg-[#EDE4D5] flex items-center justify-center text-[#8C7662] mb-5 shadow-inner">
          <ShoppingBag className="w-10 h-10 text-[#8C6222]" />
        </div>
        <h2 className="font-serif font-bold text-2xl text-[#2C1E14] mb-2">
          Keranjang Masih Kosong
        </h2>
        <p className="text-sm text-[#7A6A5B] max-w-sm mb-6">
          Temukan kopi artisanal dan kudapan pilihan Anda di Kopi Nyapa.
        </p>
        <button
          onClick={onBackToMenu}
          className="px-8 py-3.5 bg-[#2C1E14] text-[#F7F1E8] rounded-2xl font-semibold text-xs tracking-wider uppercase hover:bg-[#3D2B1F] transition-all shadow-md active:scale-95"
        >
          Jelajahi Menu Kopi
        </button>
      </div>
    );
  }

  return (
    <div className="pt-24 md:pt-28 pb-36 md:pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto min-h-screen text-[#2C1E14]">
      {/* 1. Stepper Bar (1. Review -> 2. Payment -> 3. Enjoy) */}
      <div className="flex items-center justify-center gap-2 mb-6 md:mb-8">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2C1E14] text-[#F7F1E8] text-[11px] font-bold shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
          <span>1. Review</span>
        </div>
        <span className="text-[#C79A4B] text-xs">···</span>
        <div className="px-3 py-1 rounded-full bg-[#EDE4D5] text-[#8C7662] text-[11px] font-semibold">
          2. Payment
        </div>
        <span className="text-[#DFCBB5] text-xs">···</span>
        <div className="px-3 py-1 rounded-full bg-[#EDE4D5] text-[#8C7662] text-[11px] font-semibold">
          3. Enjoy
        </div>
      </div>

      {/* 2. Responsive 2-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items & Cross-sell (7 cols on desktop) */}
        <div className="md:col-span-7 space-y-4">
          {/* Identitas Pemesan (Anti-kecurangan / Anti-tertukar saat berpindah meja) */}
          <div
            className={`p-4 sm:p-5 rounded-3xl bg-[#FFFDF9] border shadow-xs transition-all ${
              nameError ? 'border-red-500 ring-2 ring-red-400/30' : 'border-[#DECDB8]'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#EDE4D5] flex items-center justify-center text-[#8C6222] shrink-0 mt-0.5">
                <User className="w-5 h-5 text-[#8C6222]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="customer-name-input" className="font-serif font-bold text-sm sm:text-base text-[#2C1E14] flex items-center gap-1.5">
                    <span>Nama Pemesan</span>
                    <span className="text-red-500 text-xs font-sans font-bold">*Wajib Diisi</span>
                  </label>
                  <span className="text-[10px] font-semibold text-[#8C6222] bg-[#EDE4D5] px-2.5 py-0.5 rounded-full border border-[#DFCBB5]">
                    {tableName}
                  </span>
                </div>
                <p className="text-[11px] text-[#7A6A5B] mt-0.5 mb-2.5">
                  Wajib mengisi nama Anda agar pesanan tidak tertukar, disalahgunakan, atau hilang saat Anda berpindah meja.
                </p>
                <div className="relative">
                  <input
                    ref={nameInputRef}
                    id="customer-name-input"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      onCustomerNameChange(e.target.value);
                      if (e.target.value.trim()) setNameError(false);
                    }}
                    placeholder="Masukkan nama Anda (contoh: Budi / Kak Sarah)..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DECDB8] text-sm text-[#2C1E14] placeholder:text-[#A09080] focus:outline-none focus:ring-2 focus:ring-[#C79A4B] focus:border-transparent transition-all font-medium"
                  />
                </div>
                {nameError && (
                  <p className="text-xs text-red-600 font-semibold flex items-center gap-1.5 mt-2 animate-in fade-in">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Mohon isi nama Anda terlebih dahulu sebelum lanjut ke pembayaran!</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Layanan Meja: Otomatis Diantarkan Langsung ke Meja */}
          <div className="p-4 sm:p-5 rounded-3xl bg-[#FFFDF9] border border-[#DECDB8] shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 shrink-0">
                <MapPin className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-[#2C1E14]">
                    Layanan Antar Meja
                  </h3>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Gratis
                  </span>
                </div>
                <p className="text-[11px] text-[#7A6A5B] mt-0.5 leading-snug">
                  Duduk santai di <strong>{tableName}</strong>, pesanan kopi &amp; hidangan Anda akan diantarkan langsung oleh staf kafe ke meja Anda tanpa biaya tambahan.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#2C1E14] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
              PILIHAN PESANAN ({totalItemsCount} ITEM)
            </h2>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#EDE4D5] text-[#8C6222] border border-[#DFCBB5]">
              {tableName}
            </span>
          </div>

          {/* Items Cards List */}
          <div className="space-y-3">
            {cartItems.map((item) => (
              <div
                key={item.cartItemId}
                className="p-3.5 sm:p-4 rounded-3xl bg-[#FFFDF9] border border-[#E8DFD4] shadow-xs flex flex-col justify-between gap-3 hover:border-[#DFCBB5] transition-all"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={item.menuItem.image}
                    alt={item.menuItem.name}
                    className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl object-cover shrink-0 border border-[#DECDB8] bg-[#EDE4D5]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <h3 className="font-serif font-bold text-sm sm:text-base text-[#2C1E14] leading-tight">
                        {item.menuItem.name}
                      </h3>
                      <span className="font-mono font-bold text-xs sm:text-sm text-[#2C1E14] shrink-0 ml-2">
                        Rp {item.itemTotal.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#8C7662] mt-0.5 leading-snug">
                      {item.specialInstructions || 'Single Origin · Standar Seduhan'}
                    </p>
                  </div>
                </div>

                {/* Stepper and Delete row */}
                <div className="flex items-center justify-between pt-2 border-t border-[#F2ECE1]">
                  <div className="flex items-center bg-[#EDE4D5]/70 rounded-xl border border-[#DFCBB5] px-1.5 py-0.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                      className="w-6 h-6 flex items-center justify-center font-bold text-xs text-[#2C1E14] hover:bg-[#DECDB8] rounded-lg transition-colors"
                      title="Kurangi"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-bold text-xs text-[#2C1E14]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                      className="w-6 h-6 flex items-center justify-center font-bold text-xs text-[#2C1E14] hover:bg-[#DECDB8] rounded-lg transition-colors"
                      title="Tambah"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.cartItemId)}
                    className="p-1.5 text-rose-700/70 hover:text-rose-800 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1 text-xs"
                    title="Hapus item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline text-[11px]">Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Button: + Tambah Seduhan Lain */}
          <button
            type="button"
            onClick={onBackToMenu}
            className="w-full py-3 rounded-2xl border border-dashed border-[#DFCBB5] bg-[#EDE4D5]/40 hover:bg-[#EDE4D5] text-xs sm:text-sm font-semibold text-[#8C6222] transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pilihan Kopi / Kudapan Lain</span>
          </button>

          {/* Lengkapi Pesanan Anda (Cross-sell Carousel / Grid) */}
          {upsellItems.length > 0 && (
            <div className="pt-3">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#2C1E14] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
                  LENGKAPI PESANAN ANDA
                </h3>
                <span className="text-[11px] text-[#8C7662]">Kudapan pendamping</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {upsellItems.map((snack) => (
                  <div
                    key={snack.id}
                    className="p-2.5 rounded-2xl bg-[#FFFDF9] border border-[#E8DFD4] shadow-xs flex flex-col justify-between hover:border-[#DFCBB5] transition-all"
                  >
                    <img
                      src={snack.image}
                      alt={snack.name}
                      className="w-full h-20 rounded-xl object-cover mb-2 border border-[#DECDB8] bg-[#EDE4D5]"
                    />
                    <h4 className="font-serif font-bold text-xs text-[#2C1E14] truncate">
                      {snack.name}
                    </h4>
                    <p className="text-[10px] text-[#8C7662] mb-2 font-mono">
                      Rp {(snack.price / 1000).toFixed(0)}k
                    </p>
                    <button
                      type="button"
                      onClick={() => onAddUpsellItem(snack)}
                      className="w-full py-1.5 bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] rounded-xl text-[10px] font-semibold flex items-center justify-center gap-1 active:scale-95 transition-all"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Tambah</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Rincian Biaya & Desktop Checkout (5 cols on desktop) */}
        <div className="md:col-span-5 md:sticky md:top-24 space-y-4">
          <div className="p-5 sm:p-6 rounded-3xl bg-[#FFFDF9] border border-[#DFCBB5] shadow-sm text-xs space-y-3 text-[#2C1E14]">
            <div className="pb-3 border-b border-[#DFCBB5] flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-base text-[#2C1E14]">
                  Ringkasan Pesanan
                </h3>
                <p className="text-[11px] text-[#8C7662]">Pajak Restoran PB1 & Layanan</p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EDE4D5] text-[#8C6222] border border-[#DFCBB5]">
                {tableName}
              </span>
            </div>

            <div className="flex justify-between text-[#523A2A]">
              <span>Subtotal ({totalItemsCount} item)</span>
              <span className="font-mono">Rp {subtotal.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-[#523A2A]">
              <span>Pajak Restoran PB1 (10%)</span>
              <span className="font-mono">Rp {tax.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between items-center text-[#523A2A]">
              <span>Pengantaran ke Meja</span>
              <span className="text-emerald-800 font-semibold uppercase text-[10px] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Gratis
              </span>
            </div>

            <div className="pt-3 border-t border-[#DFCBB5] flex justify-between items-baseline font-bold text-[#2C1E14]">
              <span className="text-sm">Total Pembayaran</span>
              <span className="font-serif text-xl text-[#C79A4B]">
                Rp {total.toLocaleString('id-ID')}
              </span>
            </div>

            {/* Desktop Direct CTA Button (shown on md+ inside the summary card) */}
            <div className="hidden md:block pt-3">
              <button
                id="proceed-payment-btn-desktop"
                onClick={handleProceed}
                className="w-full h-12 bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] active:scale-[0.99] transition-all rounded-2xl font-bold text-sm flex items-center justify-between px-5 shadow-lg border border-[#443023]"
              >
                <span>Lanjut ke Pembayaran</span>
                <div className="flex items-center gap-1.5 text-[#C79A4B]">
                  <span>Rp {total.toLocaleString('id-ID')}</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
              <p className="text-[10px] text-center text-[#8C7662] mt-2">
                QRIS Midtrans, E-Wallet, Kartu & Bayar Kasir
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Mobile Floating Checkout CTA Bar (hidden on md+ screens) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 p-4 bg-[#FAF6F0] border-t border-[#DFCBB5] shadow-xl">
        <div className="max-w-md mx-auto">
          <button
            id="proceed-payment-btn"
            onClick={handleProceed}
            className="w-full h-13 bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] active:scale-[0.99] transition-all rounded-2xl font-bold text-sm flex items-center justify-between px-6 shadow-lg border border-[#443023]"
          >
            <span>Lanjut ke Pembayaran</span>
            <div className="flex items-center gap-1.5 text-[#C79A4B]">
              <span>Rp {total.toLocaleString('id-ID')}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
          <p className="text-[10px] text-center text-[#8C7662] mt-2">
            QRIS, E-Wallet &amp; EDC nirkontak tersedia di meja
          </p>
        </div>
      </div>
    </div>
  );
};