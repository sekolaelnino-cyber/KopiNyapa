'use client';

import React, { useState, useMemo } from 'react';
import { MenuItem, CartItem } from '@/lib/types';
import {
  Search,
  Plus,
  Minus,
  Sparkles,
  ArrowRight,
  X,
  Coffee,
  ShoppingBag,
  Trash2,
  Clock,
  CheckCircle2,
  MapPin,
  Flame,
} from 'lucide-react';

interface MenuScreenProps {
  menuItems: MenuItem[];
  onSelectItem: (item: MenuItem) => void;
  onQuickAddToCart: (item: MenuItem) => void;
  cartItems: CartItem[];
  onViewCart: () => void;
  lastAddedItemName?: string;
  onUpdateQuantity?: (cartItemId: string, delta: number) => void;
  onRemoveItem?: (cartItemId: string) => void;
  tableName?: string;
  tableFloor?: string;
  onOpenTableSelect?: () => void;
}

const CATEGORIES = [
  { id: 'All', label: 'Semua Racikan' },
  { id: 'Coffee', label: 'Seduhan Kopi' },
  { id: 'Non-Coffee', label: 'Artisan Non-Kopi' },
  { id: 'Snacks', label: 'Kudapan & Pastry' },
] as const;

export const MenuScreen: React.FC<MenuScreenProps> = ({
  menuItems,
  onSelectItem,
  cartItems,
  onViewCart,
  onUpdateQuantity,
  onRemoveItem,
  tableName = 'Meja 04',
  tableFloor = 'Lantai 1 - Area Utama',
  onOpenTableSelect,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Coffee');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category.toLowerCase().includes(selectedCategory.toLowerCase());
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.tags && item.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())));

      if (searchQuery.trim()) {
        return matchesSearch;
      }
      return matchesCategory;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cartItems.reduce((sum, item) => sum + item.itemTotal, 0);
  const taxEst = Math.round(totalCartPrice * 0.1);
  const grandTotal = totalCartPrice + taxEst;

  return (
    <div className="pt-24 sm:pt-28 pb-24 md:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-screen text-[#2C1E14]">
      {/* 1. DESKTOP ATMOSPHERE HERO BANNER (Sesuai Desain Tangkapan Layar Pengguna) */}
      <section className="hidden md:block mb-6 rounded-3xl bg-gradient-to-r from-[#2C1E14] via-[#38261A] to-[#25180F] text-[#FAF6F0] p-6 lg:p-7 shadow-xl border border-[#483324] relative overflow-hidden">
        {/* Subtle decorative background watermarks */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end pr-8">
          <Coffee className="w-56 h-56 text-[#C79A4B]" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C79A4B] animate-pulse"></span>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#C79A4B]">
                KOPI NYAPA · COFFEE &amp; ARTISAN EATERY
              </span>
            </div>
            <h1 className="font-serif text-2xl lg:text-3xl font-bold tracking-tight text-[#F7F1E8]">
              Seduhan Kopi Terbaik &amp; Penuh Ketenangan
            </h1>
            <p className="text-xs lg:text-sm text-[#D8C7B5] leading-relaxed">
              Pesan hidangan kopi artisanal dan kudapan lezat langsung dari meja Anda. Tanpa antrean, terhubung otomatis ke barista.
            </p>
          </div>

          {/* Quick Info Badges */}
          <div className="flex flex-wrap lg:flex-col gap-2.5 shrink-0">
            <div
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#443023]/80 border border-[#C79A4B]/40 text-xs font-semibold select-none text-[#F7F1E8]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#C79A4B]" />
              <span>{tableName}</span>
              <span className="text-[#C5B4A1]">({tableFloor})</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#443023]/60 border border-[#614734] text-xs text-[#D8C7B5] select-none">
              <Clock className="w-3.5 h-3.5 text-[#C79A4B]" />
              <span>Estimasi Seduh: ~5 Menit</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TOOLBAR: SEARCH & KATEGORI RACIKAN (Responsive 1-Baris di Laptop, Rapih & Sesuai Desain) */}
      <div className="mb-6 sticky top-20 bg-[#FAF6F0] z-30 py-3 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 border-b border-[#DFCBB5] shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Category Filter Pills ("Semua Racikan", dkk) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 order-2 md:order-1">
            {CATEGORIES.map((cat) => {
              const isActive =
                (cat.id === 'All' && selectedCategory === 'All') ||
                selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  id={`cat-tab-${cat.id.toLowerCase()}`}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setSearchQuery('');
                  }}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${
                    isActive
                      ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-sm'
                      : 'bg-white hover:bg-[#EDE4D5] border border-[#DFCBB5] text-[#523A2A]'
                  }`}
                >
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Kolom Search: Di atas pada Mobile, Berdampingan Sebaris di Laptop/Desktop */}
          <div className="relative w-full md:w-72 lg:w-80 xl:w-96 shrink-0 order-1 md:order-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C6222]" />
            <input
              id="menu-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari seduhan atau kudapan..."
              className="w-full h-10 pl-10 pr-9 rounded-full border border-[#B88738] bg-white focus:ring-2 focus:ring-[#C79A4B]/30 focus:border-[#8C6222] transition-all text-xs sm:text-sm font-medium text-[#2C1E14] placeholder:text-[#8C7662] outline-none shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#EDE4D5] hover:bg-[#DFCBB5] flex items-center justify-center text-[#2C1E14] transition-colors"
                title="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Info Status Pencarian (Hanya muncul jika sedang mencari) */}
      {searchQuery && (
        <div className="mb-4 -mt-2 flex items-center justify-between text-xs text-[#523A2A] px-1">
          <span>
            Hasil pencarian untuk: <strong className="text-[#2C1E14]">&ldquo;{searchQuery}&rdquo;</strong> ({filteredItems.length} menu ditemukan)
          </span>
          <button
            onClick={() => setSearchQuery('')}
            className="text-xs font-semibold text-[#8C6222] hover:underline"
          >
            ✕ Reset Pencarian
          </button>
        </div>
      )}

      {/* 3. MAIN CONTENT: 2-COLUMN DESKTOP MASTER LAYOUT (Menu Grid on Left + Live Desk Cart on Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: PRODUCT CATALOG GRID (8 or 12 Cols depending on screen) */}
        <div className="xl:col-span-8 space-y-6">
          {/* Section Heading & Count */}
          <div className="flex items-center justify-between pb-2 pt-1 border-b border-[#DFCBB5]/50">
            <div className="flex items-center gap-2.5">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2C1E14] tracking-tight">
                {selectedCategory === 'All'
                  ? 'Seluruh Racikan Kedai'
                  : selectedCategory === 'Coffee'
                  ? 'Pilihan Seduhan Kopi'
                  : selectedCategory === 'Non-Coffee'
                  ? 'Artisan Non-Kopi'
                  : 'Kudapan & Fresh Pastry'}
              </h2>
              <span className="text-xs font-semibold text-[#8C7662] bg-[#EDE4D5] px-2.5 py-0.5 rounded-full border border-[#DFCBB5]">
                {filteredItems.length} Pilihan
              </span>
            </div>

            <span className="text-[10px] uppercase font-bold tracking-widest text-[#8C6222] bg-[#C79A4B]/20 border border-[#C79A4B]/30 px-3 py-1 rounded-full">
              PILIHAN MEJA
            </span>
          </div>

          {/* Product Cards Grid: 1 col on mobile, 2 col on tablet, 2-3 col on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {filteredItems.map((item, idx) => {
              const isItemAvailable = item.isAvailable !== false;
              const cartItem = cartItems.find((ci) => ci.menuItem.id === item.id);

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className={`group cursor-pointer rounded-3xl p-3.5 border transition-all flex flex-col justify-between ${
                    !isItemAvailable
                      ? 'bg-[#F5EFE6]/70 border-[#DFCBB5] opacity-75'
                      : 'bg-[#FFFDF9] border-[#E8DFD4] shadow-[0_4px_20px_rgba(44,30,20,0.03)] hover:shadow-lg hover:border-[#C79A4B]/40 hover:-translate-y-0.5'
                  }`}
                >
                  <div>
                    {/* Image & Bestseller Badge */}
                    <div className="relative w-full h-44 rounded-2xl overflow-hidden mb-3 bg-[#EFE5D6]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`w-full h-full object-cover transition-transform duration-500 ${
                          !isItemAvailable ? 'grayscale-[40%]' : 'group-hover:scale-105'
                        }`}
                      />

                      {/* Out of Stock Overlay */}
                      {!isItemAvailable && (
                        <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] flex items-center justify-center">
                          <span className="bg-[#5C2424] text-[#F7F1E8] text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-full shadow-md border border-[#853939]">
                            Stok Habis
                          </span>
                        </div>
                      )}

                      {/* Bestseller Badge */}
                      {isItemAvailable && (idx === 0 || item.isBestSeller) && (
                        <span className="absolute top-2.5 right-2.5 bg-[#2C1E14]/90 backdrop-blur-xs text-[#F7F1E8] text-[9px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
                          <Flame className="w-3 h-3 text-[#C79A4B]" />
                          <span>ANDALAN</span>
                        </span>
                      )}

                      {/* Active in-cart indicator */}
                      {cartItem && (
                        <span className="absolute bottom-2.5 left-2.5 bg-[#C79A4B] text-[#2C1E14] text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md">
                          {cartItem.quantity}x di Keranjang
                        </span>
                      )}
                    </div>

                    {/* Title & Description */}
                    <div className="px-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          className={`font-serif font-bold text-base transition-colors leading-snug ${
                            !isItemAvailable
                              ? 'text-[#7A6A5B]'
                              : 'text-[#2C1E14] group-hover:text-[#8C6222]'
                          }`}
                        >
                          {item.name}
                        </h3>
                      </div>

                      <p className="text-xs text-[#7A6A5B] mt-1 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Dietary / Feature Tags */}
                      <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
                        {item.tags && item.tags.slice(0, 2).map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md bg-[#EDE4D5] text-[#7A6A5B]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Price & Action Button */}
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#F2ECE1] px-1">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#8C7662] block leading-none">
                        Harga
                      </span>
                      <span className="font-serif font-bold text-base text-[#2C1E14]">
                        Rp {item.price.toLocaleString('id-ID')}
                      </span>
                    </div>

                    {!isItemAvailable ? (
                      <span className="px-3 py-1 rounded-full bg-[#EAE0D0] text-[#7A6A5B] text-[11px] font-bold border border-[#DFCBB5] select-none">
                        Habis
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectItem(item);
                        }}
                        className="h-9 px-3.5 rounded-full bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] flex items-center gap-1.5 shadow-sm active:scale-95 transition-all text-xs font-semibold"
                        title="Pilih & Kustomisasi Rasa"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#C79A4B] stroke-[2.5]" />
                        <span>Pilih</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty Search Result State */}
          {filteredItems.length === 0 && (
            <div className="py-12 px-6 rounded-3xl bg-white border-2 border-dashed border-[#DFCBB5] text-center space-y-4 my-4">
              <div className="w-16 h-16 rounded-full bg-[#FAF6F0] flex items-center justify-center text-[#8C6222] mx-auto border border-[#DECDB8]">
                <Search className="w-8 h-8 text-[#C79A4B]" />
              </div>
              <div className="max-w-md mx-auto">
                <h3 className="font-serif font-bold text-lg text-[#2C1E14]">
                  Menu &ldquo;{searchQuery}&rdquo; Tidak Ditemukan
                </h3>
                <p className="text-xs sm:text-sm text-[#7A6A5B] mt-1.5 leading-relaxed">
                  Tidak ada menu yang sesuai dengan kata kunci tersebut. Coba gunakan kata kunci lain seperti &ldquo;Latte&rdquo;, &ldquo;Matcha&rdquo;, &ldquo;Croissant&rdquo;, atau kembalikan ke seluruh racikan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-6 py-2.5 rounded-full bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] text-xs font-bold transition-all shadow-sm"
              >
                Lihat Seluruh Racikan Kedai
              </button>
            </div>
          )}

          {/* Calming Quote Box */}
          <div className="p-5 rounded-3xl bg-[#EDE4D5]/70 border border-[#DFCBB5] text-xs text-[#523A2A] flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#C79A4B] shrink-0 mt-0.5" />
            <div>
              <p className="font-serif font-bold text-sm text-[#2C1E14] mb-0.5">
                Seduhan Kopi Berkualitas di Kopi Nyapa
              </p>
              <p className="text-[11px] text-[#7A6A5B] leading-relaxed">
                Setiap seduhan diracik menggunakan biji kopi sangrai rumah (*house-roasted*) dengan rasio seduhan terukur. Nikmati waktu santai Anda di meja selagi barista kami menyempurnakan cangkir Anda.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE DESK CART SIDEBAR (Khusus Laptop / Desktop Layar Lebar) */}
        <aside className="hidden xl:block xl:col-span-4 sticky top-[148px] z-20 bg-[#FFFDF9] rounded-3xl p-6 border border-[#E8DFD4] shadow-md space-y-5">
          <div className="flex items-center justify-between border-b border-[#F2ECE1] pb-3.5">
            <div>
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#8C6222]" />
                <h3 className="font-serif text-lg font-bold text-[#2C1E14]">
                  Pesanan Meja
                </h3>
              </div>
              <p className="text-[11px] text-[#7A6A5B] mt-0.5">
                {tableName} · {tableFloor}
              </p>
            </div>

            <span className="px-2.5 py-0.5 rounded-full bg-[#EDE4D5] text-[#8C6222] text-xs font-bold">
              {totalCartCount} Item
            </span>
          </div>

          {/* Cart Items List */}
          {cartItems.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#EDE4D5] flex items-center justify-center text-[#8C7662] mx-auto shadow-inner">
                <Coffee className="w-7 h-7 text-[#C79A4B]" />
              </div>
              <div>
                <p className="font-serif font-bold text-sm text-[#2C1E14]">
                  Keranjang Masih Kosong
                </p>
                <p className="text-xs text-[#7A6A5B] max-w-xs mx-auto mt-1">
                  Pilihlah seduhan favorit atau kudapan hangat di sebelah kiri untuk ditambahkan ke meja Anda.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-3 max-h-[260px] 2xl:max-h-[360px] overflow-y-auto pr-1">
                {cartItems.map((ci) => (
                  <div
                    key={ci.cartItemId}
                    className="p-3 rounded-2xl bg-[#EDE4D5]/40 border border-[#DFCBB5]/80 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-[#2C1E14] truncate">
                        {ci.menuItem.name}
                      </p>
                      <p className="text-[10px] text-[#7A6A5B] truncate">
                        Rp {ci.unitPrice.toLocaleString('id-ID')} · {ci.specialInstructions || 'Standar'}
                      </p>
                    </div>

                    {/* Stepper Quantity */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {onUpdateQuantity && (
                        <button
                          onClick={() => onUpdateQuantity(ci.cartItemId, -1)}
                          className="w-6 h-6 rounded-lg bg-[#FAF6F0] hover:bg-[#EAE0D0] text-[#2C1E14] flex items-center justify-center border border-[#DFCBB5]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                      )}
                      <span className="font-bold text-xs w-5 text-center text-[#2C1E14]">
                        {ci.quantity}
                      </span>
                      {onUpdateQuantity && (
                        <button
                          onClick={() => onUpdateQuantity(ci.cartItemId, 1)}
                          className="w-6 h-6 rounded-lg bg-[#2C1E14] hover:bg-[#3D2B1F] text-[#FAF6F0] flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3 text-[#C79A4B]" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Calculation Summary */}
              <div className="space-y-1.5 pt-3 border-t border-[#F2ECE1] text-xs">
                <div className="flex justify-between text-[#7A6A5B]">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-[#2C1E14]">
                    Rp {totalCartPrice.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between text-[#7A6A5B]">
                  <span>Pajak PB1 (10%):</span>
                  <span>Rp {taxEst.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#2C1E14] pt-2 border-t border-[#DFCBB5]">
                  <span>Total Tagihan:</span>
                  <span className="font-serif text-[#8C6222] text-base">
                    Rp {grandTotal.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={onViewCart}
                className="w-full h-12 bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] active:scale-[0.99] transition-all rounded-2xl font-bold text-xs tracking-wider uppercase flex items-center justify-between px-5 shadow-lg border border-[#443023]"
              >
                <span>Tinjau &amp; Bayar Pesanan</span>
                <ArrowRight className="w-4 h-4 text-[#C79A4B]" />
              </button>
            </>
          )}
        </aside>
      </div>

      {/* 4. MOBILE / TABLET FLOATING CART PILL (Hidden on XL screen where sidebar is active) */}
      {totalCartCount > 0 && (
        <div className="xl:hidden fixed bottom-4 left-0 right-0 z-30 px-4 max-w-md mx-auto animate-slide-up">
          <button
            onClick={onViewCart}
            className="w-full bg-[#2C1E14] text-[#F7F1E8] p-3.5 rounded-2xl shadow-xl flex items-center justify-between hover:bg-[#3D2B1F] active:scale-[0.99] transition-all border border-[#443023]"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-[#C79A4B] text-[#2C1E14] flex items-center justify-center text-xs font-bold">
                {totalCartCount}
              </div>
              <span className="text-xs font-semibold tracking-wide">
                KERANJANG · Rp {totalCartPrice.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-[#C79A4B]">
              <span>Lihat Pesanan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
};