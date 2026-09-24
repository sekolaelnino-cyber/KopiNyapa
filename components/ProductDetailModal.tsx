'use client';

import React, { useState, useEffect } from 'react';
import { MenuItem, CartItem } from '@/lib/types';
import { X, Check } from 'lucide-react';

interface ProductDetailModalProps {
  item: MenuItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
}

interface AddonOption {
  id: string;
  name: string;
  price: number;
}

const DEFAULT_ADDONS: AddonOption[] = [
  { id: 'extra-shot', name: 'Extra Shot Espresso', price: 8000 },
  { id: 'gula-aren', name: 'Gula Aren Cair Organik', price: 4000 },
  { id: 'cold-foam', name: 'Cold Foam Krim Lembut', price: 7000 },
];

const SWEETNESS_OPTIONS = [
  { percent: '0%', label: 'Nol' },
  { percent: '25%', label: 'Sedikit' },
  { percent: '50%', label: 'Sedang' },
  { percent: '75%', label: 'Manis' },
  { percent: '100%', label: 'Ekstra' },
];

const ICE_OPTIONS = [
  { id: 'no-ice', label: 'Tanpa Es' },
  { id: 'less-ice', label: 'Sedikit' },
  { id: 'normal-ice', label: 'Normal' },
  { id: 'extra-ice', label: 'Ekstra' },
];

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedSweetness, setSelectedSweetness] = useState('50%');
  const [selectedIce, setSelectedIce] = useState('Normal');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['extra-shot']);
  const [specialInstructions, setSpecialInstructions] = useState('');

  useEffect(() => {
    if (item) {
      setQuantity(1);
      setSelectedSweetness('50%');
      setSelectedIce('Normal');
      setSelectedAddons(['extra-shot']);
      setSpecialInstructions('');
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addonsTotal = selectedAddons.reduce((acc, id) => {
    const found = DEFAULT_ADDONS.find((a) => a.id === id);
    return acc + (found ? found.price : 0);
  }, 0);

  const unitPrice = item.price + addonsTotal;
  const totalPrice = unitPrice * quantity;

  const handleAdd = () => {
    const addonsNames = selectedAddons
      .map((id) => DEFAULT_ADDONS.find((a) => a.id === id)?.name)
      .filter(Boolean)
      .join(', ');

    const specsSummary = [
      `Manis ${selectedSweetness}`,
      `Es ${selectedIce}`,
      addonsNames ? `+${addonsNames}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    const newItem: CartItem = {
      cartItemId: `${item.id}-${Date.now()}`,
      menuItem: item,
      quantity,
      sugarLevel: selectedSweetness,
      iceLevel: selectedIce,
      specialInstructions: specialInstructions.trim()
        ? `${specsSummary} (${specialInstructions.trim()})`
        : specsSummary,
      unitPrice,
      itemTotal: totalPrice,
    };

    onAddToCart(newItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center overflow-hidden md:p-4">
      {/* Backdrop */}
      <div
        id="product-modal-backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-[#23170F]/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
      />

      {/* Sheet / Dialog Modal */}
      <div
        className="relative z-10 w-full max-w-md md:max-w-xl bg-[#FAF6F0] rounded-t-[32px] md:rounded-3xl max-h-[90vh] md:max-h-[85vh] flex flex-col shadow-2xl border-t md:border border-[#DFCBB5] overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-[#E8DFD4]/70">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
            <span className="font-mono text-xs font-bold tracking-widest text-[#2C1E14] uppercase">
              PILIHAN KOPI · SESUAIKAN
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#EDE4D5] hover:bg-[#E2D5C3] text-[#2C1E14] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-6 py-4 space-y-6 flex-1 text-[#2C1E14]">
          {/* Product Preview Card */}
          <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-[#EDE4D5]/70 border border-[#DFCBB5]">
            <img
              src={item.image}
              alt={item.name}
              className="w-20 h-20 rounded-xl object-cover shadow-sm shrink-0 border border-[#DECDB8]"
            />
            <div className="flex-1 min-w-0">
              <span className="inline-block text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md bg-[#C79A4B]/20 text-[#8C6222] border border-[#C79A4B]/30 mb-1">
                SIGNATURE SERIES
              </span>
              <h3 className="font-serif font-bold text-base text-[#2C1E14] leading-tight truncate">
                {item.name}
              </h3>
              <p className="text-[11px] text-[#7A6A5B] line-clamp-2 mt-0.5">
                {item.description}
              </p>
              <p className="font-semibold text-xs text-[#C79A4B] mt-1">
                Rp {item.price.toLocaleString('id-ID')} <span className="text-[10px] text-[#8C7662] font-normal">/ porsi dasar</span>
              </p>
            </div>
          </div>

          {/* 1. Tingkat Manis / Sweetness */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2C1E14] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
                TINGKAT MANIS / SWEETNESS
              </span>
              <span className="text-[10px] uppercase font-semibold text-[#8C7662] bg-[#EDE4D5] px-2 py-0.5 rounded-md">
                PILIH 1
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {SWEETNESS_OPTIONS.map((opt) => {
                const isSelected = selectedSweetness === opt.percent;
                return (
                  <button
                    key={opt.percent}
                    type="button"
                    onClick={() => setSelectedSweetness(opt.percent)}
                    className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl text-center border transition-all ${
                      isSelected
                        ? 'bg-[#2C1E14] text-[#F7F1E8] border-[#2C1E14] shadow-sm'
                        : 'bg-[#EDE4D5]/60 border-[#DFCBB5] text-[#3D2B1F] hover:bg-[#EDE4D5]'
                    }`}
                  >
                    <span className="font-bold text-xs">{opt.percent}</span>
                    <span className={`text-[10px] mt-0.5 ${isSelected ? 'text-[#C79A4B]' : 'text-[#7A6A5B]'}`}>
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Tingkat Es / Ice Level */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2C1E14] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
                TINGKAT ES / ICE LEVEL
              </span>
              <span className="text-xs font-semibold text-[#C79A4B]">
                {selectedIce} (Standard)
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {ICE_OPTIONS.map((opt) => {
                const isSelected = selectedIce === opt.label;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedIce(opt.label)}
                    className={`py-2 px-2 rounded-xl text-xs font-medium text-center border transition-all ${
                      isSelected
                        ? 'bg-[#2C1E14] text-[#F7F1E8] border-[#2C1E14] font-semibold'
                        : 'bg-[#EDE4D5]/60 border-[#DFCBB5] text-[#3D2B1F] hover:bg-[#EDE4D5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Tambahan / Add-ons */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2C1E14] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
                TAMBAHAN / ADD-ONS
              </span>
              <span className="text-[10px] text-[#8C7662]">Opsi Bebas</span>
            </div>
            <div className="space-y-2">
              {DEFAULT_ADDONS.map((addon) => {
                const isChecked = selectedAddons.includes(addon.id);
                return (
                  <div
                    key={addon.id}
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-[#EDE4D5] border-[#C79A4B]/60 shadow-xs'
                        : 'bg-[#EDE4D5]/40 border-[#DFCBB5] hover:bg-[#EDE4D5]/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                          isChecked
                            ? 'bg-[#2C1E14] text-[#C79A4B]'
                            : 'border border-[#C79A4B]/60 bg-white'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-medium text-[#2C1E14]">
                        {addon.name}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#8C6222]">
                      +Rp {addon.price.toLocaleString('id-ID')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Catatan Khusus */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#2C1E14] mb-1.5">
              Catatan Barista (Opsional)
            </label>
            <input
              type="text"
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Contoh: Es batu dipisah, jangan terlalu panas..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFCBB5] bg-white text-xs text-[#2C1E14] placeholder:text-[#9E8C79] focus:outline-none focus:ring-1 focus:ring-[#C79A4B]"
            />
          </div>

          {item.isAvailable === false && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-600 shrink-0"></span>
              <span>Mohon maaf, menu ini sedang habis atau dinonaktifkan oleh barista kedai.</span>
            </div>
          )}
        </div>

        {/* Bottom CTA Bar matching Screen 1 */}
        <div className="p-4 bg-[#EDE4D5] border-t border-[#DFCBB5] flex items-center gap-3">
          {/* Stepper */}
          <div className={`flex items-center bg-white border border-[#DFCBB5] rounded-2xl px-2 py-1 shadow-xs ${
            item.isAvailable === false ? 'opacity-40 pointer-events-none' : ''
          }`}>
            <button
              disabled={item.isAvailable === false}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-8 h-8 flex items-center justify-center text-sm font-bold text-[#2C1E14] hover:bg-[#EDE4D5] rounded-xl"
            >
              -
            </button>
            <span className="w-8 text-center font-bold text-sm text-[#2C1E14]">
              {quantity}
            </span>
            <button
              disabled={item.isAvailable === false}
              onClick={() => setQuantity((q) => q + 1)}
              className="w-8 h-8 flex items-center justify-center text-sm font-bold text-[#2C1E14] hover:bg-[#EDE4D5] rounded-xl"
            >
              +
            </button>
          </div>

          {/* Add to Cart Button */}
          <button
            disabled={item.isAvailable === false}
            onClick={handleAdd}
            className={`flex-1 h-12 rounded-2xl font-semibold text-xs sm:text-sm flex items-center justify-between px-5 transition-all ${
              item.isAvailable === false
                ? 'bg-[#DECDB8] text-[#8C7662] cursor-not-allowed shadow-none'
                : 'bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] active:scale-[0.98] shadow-md cursor-pointer'
            }`}
          >
            <span>{item.isAvailable === false ? 'Stok Sedang Habis' : 'Tambah ke Keranjang'}</span>
            <span className="font-mono font-bold text-[#C79A4B]">
              Rp {totalPrice.toLocaleString('id-ID')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};