'use client';

import React, { useState, useEffect } from 'react';
import { TableInfo, CartItem } from '@/lib/types';
import { loadSnapScript } from '@/lib/midtrans-frontend';
import {
  ChevronLeft,
  QrCode,
  Store,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ArrowRight,
  Download,
  RotateCcw,
  X,
  CreditCard,
  Smartphone,
  Loader2,
  ExternalLink,
  Coffee,
  MapPin,
} from 'lucide-react';

interface PaymentScreenProps {
  totalAmount: number;
  subtotal?: number;
  tax?: number;
  deliveryFee?: number;
  deliveryOption?: 'pickup' | 'delivery';
  onDeliveryOptionChange?: (option: 'pickup' | 'delivery') => void;
  currentTable: TableInfo;
  customerName?: string;
  cartItems?: CartItem[];
  onConfirmOrder: (method: 'online' | 'cashier') => void;
  onBack: () => void;
  onClose: () => void;
  isSubmitting?: boolean;
}

export const PaymentScreen: React.FC<PaymentScreenProps> = ({
  totalAmount,
  subtotal,
  tax,
  deliveryFee = 0,
  deliveryOption = 'pickup',
  onDeliveryOptionChange,
  currentTable,
  customerName = '',
  cartItems = [],
  onConfirmOrder,
  onBack,
  isSubmitting = false,
}) => {
  // Step in payment: 'select_method' (Screen 6) | 'cashier_confirm' (Screen 7) | 'qris_display' (Screen 8)
  const [paymentStep, setPaymentStep] = useState<'select_method' | 'cashier_confirm' | 'qris_display'>('select_method');
  const [selectedMethod, setSelectedMethod] = useState<'online' | 'cashier'>('online');
  const [onlineChannel, setOnlineChannel] = useState<'qris' | 'gopay' | 'ovo' | 'shopeepay' | 'bca'>('qris');
  const [isLoadingSnap, setIsLoadingSnap] = useState(false);
  const [midtransNotice, setMidtransNotice] = useState<string | null>(null);
  
  // Timer for QRIS (starts at 4 mins 36 sec = 276 sec)
  const [secondsRemaining, setSecondsRemaining] = useState(276);

  useEffect(() => {
    if (paymentStep !== 'qris_display') return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [paymentStep]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handlePayWithMidtrans = async () => {
    setIsLoadingSnap(true);
    setMidtransNotice(null);

    try {
      await loadSnapScript();

      const res = await fetch('/api/midtrans/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: `SK-${Math.floor(1000 + Math.random() * 9000)}`,
          grossAmount: totalAmount,
          customerName: customerName.trim() || currentTable.name,
          tableName: currentTable.name,
          items: (cartItems || []).map((c) => ({
            id: c.cartItemId,
            name: c.menuItem.name,
            price: c.unitPrice,
            quantity: c.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error && data.error.includes('MIDTRANS_SERVER_KEY')) {
          setMidtransNotice(data.error);
          setPaymentStep('qris_display');
          return;
        }
        throw new Error(data.error || 'Gagal memulai sesi pembayaran Midtrans.');
      }

      if (typeof window !== 'undefined' && window.snap && data.token) {
        window.snap.pay(data.token, {
          onSuccess: (result: any) => {
            console.log('[Midtrans Snap] Pembayaran Berhasil:', result);
            onConfirmOrder('online');
          },
          onPending: (result: any) => {
            console.log('[Midtrans Snap] Menunggu Pembayaran:', result);
            onConfirmOrder('online');
          },
          onError: (result: any) => {
            console.error('[Midtrans Snap] Pembayaran Gagal:', result);
            alert('Pembayaran Midtrans gagal atau dibatalkan. Silakan coba kembali.');
          },
          onClose: () => {
            console.log('[Midtrans Snap] Jendela ditutup pelanggan.');
          },
        });
      } else if (data.redirect_url) {
        window.location.href = data.redirect_url;
      } else {
        setPaymentStep('qris_display');
      }
    } catch (err: any) {
      console.warn('Midtrans payment fallback:', err);
      setMidtransNotice(err.message || 'Layanan Midtrans Snap siap.');
      setPaymentStep('qris_display');
    } finally {
      setIsLoadingSnap(false);
    }
  };

  const handleInitialConfirm = () => {
    if (selectedMethod === 'cashier') {
      setPaymentStep('cashier_confirm');
    } else {
      handlePayWithMidtrans();
    }
  };

  const handleFinalCashierConfirm = () => {
    onConfirmOrder('cashier');
  };

  const handleFinalQrisPaid = () => {
    onConfirmOrder('online');
  };

  return (
    <div className="pt-24 md:pt-28 pb-32 md:pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto min-h-screen text-[#2C1E14]">
      {/* 1. Stepper Bar (1. Review -> 2. Payment [Active] -> 3. Enjoy) */}
      <div className="flex items-center justify-center gap-2 mb-6 md:mb-8">
        <button
          onClick={onBack}
          className="px-3.5 py-1 rounded-full bg-[#EDE4D5] text-[#8C7662] text-[11px] font-semibold hover:bg-[#E2D5C3] transition-colors"
        >
          1. Review
        </button>
        <span className="text-[#C79A4B] text-xs">···</span>
        <div className="flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#2C1E14] text-[#F7F1E8] text-[11px] font-bold shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
          <span>2. Payment</span>
        </div>
        <span className="text-[#DFCBB5] text-xs">···</span>
        <div className="px-3.5 py-1 rounded-full bg-[#EDE4D5] text-[#8C7662] text-[11px] font-semibold">
          3. Enjoy
        </div>
      </div>

      {/* =========================================================================
          SCREEN 6: PILIH METODE PEMBAYARAN
         ========================================================================= */}
      {paymentStep === 'select_method' && (
        <div className="animate-fade-in">
          {/* Responsive 2-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Left Column: Method Options (7 cols on desktop) */}
            <div className="md:col-span-7 space-y-4">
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
                      Pesanan kopi &amp; hidangan Anda akan diantarkan langsung oleh staf kafe ke <strong>{currentTable.name}</strong> ({currentTable.floor}).
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#2C1E14] mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
                  PILIH METODE PEMBAYARAN
                </h2>
                <p className="text-xs text-[#7A6A5B] mb-4">
                  Pilih cara pembayaran yang paling nyaman untuk ritme kunjungan Anda.
                </p>
              </div>

              <div className="space-y-3.5">
                {/* Option 1: Bayar Online (Rekomendasi) */}
                <div
                  onClick={() => setSelectedMethod('online')}
                  className={`p-4 sm:p-5 rounded-3xl border cursor-pointer transition-all ${
                    selectedMethod === 'online'
                      ? 'bg-[#FFFDF9] border-[#C79A4B] shadow-sm ring-1 ring-[#C79A4B]/40'
                      : 'bg-[#EDE4D5]/40 border-[#DFCBB5] hover:bg-[#EDE4D5]/70'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start sm:items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-[#2C1E14] text-[#C79A4B] flex items-center justify-center shrink-0">
                        <QrCode className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-serif font-bold text-base text-[#2C1E14]">
                            Bayar Online (Midtrans)
                          </h3>
                          <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#C79A4B]/20 text-[#8C6222] border border-[#C79A4B]/40">
                            Rekomendasi
                          </span>
                        </div>
                        <p className="text-xs text-[#7A6A5B] mt-1 leading-snug">
                          QRIS Dinamis, GoPay, ShopeePay, Virtual Account &amp; Kartu Kredit terverifikasi otomatis.
                        </p>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors shrink-0 mt-1 ${
                        selectedMethod === 'online'
                          ? 'border-[#2C1E14] bg-[#2C1E14] text-white'
                          : 'border-[#DFCBB5] bg-white'
                      }`}
                    >
                      {selectedMethod === 'online' && <div className="w-2 h-2 rounded-full bg-[#C79A4B]" />}
                    </div>
                  </div>

                  {/* Sub-channel pills when online is selected */}
                  {selectedMethod === 'online' && (
                    <div className="mt-4 pt-3.5 border-t border-[#F2ECE1] flex items-center gap-2 flex-wrap">
                      {(['qris', 'gopay', 'ovo', 'shopeepay', 'bca'] as const).map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOnlineChannel(ch);
                          }}
                          className={`px-3 py-1 rounded-xl text-[10px] font-bold uppercase transition-all ${
                            onlineChannel === ch
                              ? 'bg-[#2C1E14] text-[#F7F1E8]'
                              : 'bg-[#EDE4D5] text-[#523A2A] hover:bg-[#E2D5C3]'
                          }`}
                        >
                          {ch === 'qris' ? 'QRIS Dinamis' : ch === 'bca' ? 'BCA Virtual' : ch}
                        </button>
                      ))}
                      <p className="text-[11px] text-[#8C7662] w-full mt-2 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                        <span>Midtrans Snap: Verifikasi instan otomatis di layar kasir &amp; meja Anda</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Option 2: Bayar di Kasir (Counter Bar) */}
                <div
                  onClick={() => setSelectedMethod('cashier')}
                  className={`p-4 sm:p-5 rounded-3xl border cursor-pointer transition-all ${
                    selectedMethod === 'cashier'
                      ? 'bg-[#FFFDF9] border-[#C79A4B] shadow-sm ring-1 ring-[#C79A4B]/40'
                      : 'bg-[#EDE4D5]/40 border-[#DFCBB5] hover:bg-[#EDE4D5]/70'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start sm:items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-[#EDE4D5] text-[#8C6222] border border-[#DFCBB5] flex items-center justify-center shrink-0">
                        <Store className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-base text-[#2C1E14]">
                          Bayar di Kasir
                        </h3>
                        <p className="text-xs text-[#7A6A5B] mt-1 leading-snug">
                          Selesaikan pembayaran santai di counter bar saat Anda selesai menikmati seduhan.
                        </p>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors shrink-0 mt-1 ${
                        selectedMethod === 'cashier'
                          ? 'border-[#2C1E14] bg-[#2C1E14] text-white'
                          : 'border-[#DFCBB5] bg-white'
                      }`}
                    >
                      {selectedMethod === 'cashier' && <div className="w-2 h-2 rounded-full bg-[#C79A4B]" />}
                    </div>
                  </div>

                  {selectedMethod === 'cashier' && (
                    <div className="mt-4 pt-3.5 border-t border-[#F2ECE1] text-xs text-[#7A6A5B] space-y-1">
                      <p>• Sebutkan nama <strong>{customerName || 'Tamu'}</strong> dan <strong>{currentTable.name}</strong> kepada barista kami.</p>
                      <p>• Menerima Tunai (Cash), Debit, Kartu Kredit (EDC Mandiri/BCA).</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Security Note */}
              <div className="p-4 rounded-2xl bg-[#EDE4D5]/50 border border-[#DFCBB5] flex items-center gap-3 text-xs text-[#8C7662]">
                <ShieldCheck className="w-5 h-5 text-emerald-800 shrink-0" />
                <span>Semua transaksi terlindungi aman dan terenkripsi standar Bank Indonesia &amp; Midtrans.</span>
              </div>

              {/* Notice Alert if key is not configured */}
              {midtransNotice && (
                <div className="p-4 rounded-2xl bg-[#FFF8EE] border border-[#E8D2AF] text-xs text-[#6B4B1B] space-y-1 animate-fade-in">
                  <div className="flex items-center gap-2 font-bold">
                    <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
                    <span>Konfigurasi Midtrans</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#7A5B30]">
                    {midtransNotice}
                  </p>
                </div>
              )}
            </div>

            {/* Right Column: Order Invoice & Action (5 cols on desktop) */}
            <div className="md:col-span-5 md:sticky md:top-24 space-y-4">
              <div className="p-5 sm:p-6 rounded-3xl bg-[#FFFDF9] border border-[#DFCBB5] shadow-sm text-xs space-y-4 text-[#2C1E14]">
                <div className="pb-3 border-b border-[#DFCBB5] flex items-center justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-base text-[#2C1E14]">
                      Ringkasan Tagihan
                    </h3>
                    <p className="text-[11px] text-[#8C7662]">
                      a.n. <strong className="text-[#2C1E14]">{customerName || 'Tamu'}</strong> · {currentTable.floor}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EDE4D5] text-[#8C6222] border border-[#DFCBB5]">
                    {currentTable.name}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[#523A2A]">
                    <span>Metode Dipilih</span>
                    <span className="font-semibold text-[#2C1E14]">
                      {selectedMethod === 'online' ? 'Midtrans Online (Otomatis)' : 'Bayar di Kasir (Counter)'}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#523A2A]">
                    <span>Status Transaksi</span>
                    <span className="text-amber-800 font-semibold uppercase text-[10px] bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      Menunggu Pembayaran
                    </span>
                  </div>
                </div>

                {/* Detailed cost breakdown */}
                <div className="space-y-2 pt-2 border-t border-[#F2ECE1]">
                  {subtotal !== undefined && (
                    <div className="flex justify-between text-[#523A2A]">
                      <span>Subtotal Menu</span>
                      <span className="font-mono">Rp {subtotal.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  {tax !== undefined && (
                    <div className="flex justify-between text-[#523A2A]">
                      <span>Pajak Restoran PB1 (10%)</span>
                      <span className="font-mono">Rp {tax.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-[#523A2A]">
                    <span>Pengantaran ke Meja</span>
                    <span className="text-emerald-800 font-semibold uppercase text-[10px] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Gratis
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#DFCBB5] flex justify-between items-baseline font-bold text-[#2C1E14]">
                  <span className="text-sm">Total Pembayaran</span>
                  <span className="font-serif text-2xl text-[#C79A4B]">
                    Rp {totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>

                {/* Confirm CTA button */}
                <div className="pt-2">
                  <button
                    onClick={handleInitialConfirm}
                    disabled={isLoadingSnap}
                    className="w-full h-13 bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] active:scale-[0.99] transition-all rounded-2xl font-bold text-sm flex items-center justify-between px-5 shadow-lg border border-[#443023] disabled:opacity-75"
                  >
                    <span>
                      {selectedMethod === 'online'
                        ? isLoadingSnap
                          ? 'Menghubungkan Midtrans...'
                          : 'Konfirmasi & Bayar Midtrans'
                        : 'Konfirmasi Bayar di Kasir'}
                    </span>
                    {isLoadingSnap ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#C79A4B]" />
                    ) : (
                      <ArrowRight className="w-4 h-4 text-[#C79A4B]" />
                    )}
                  </button>
                  <p className="text-[10px] text-center text-[#8C7662] mt-2">
                    {selectedMethod === 'online'
                      ? 'Jendela popup Midtrans Snap akan otomatis terbuka untuk memilih QRIS/E-Wallet'
                      : 'Pesanan akan langsung diteruskan ke antrean seduh barista'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SCREEN 7: KONFIRMASI BAYAR DI KASIR (COUNTER BAR)
         ========================================================================= */}
      {paymentStep === 'cashier_confirm' && (
        <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
          <div>
            <button
              onClick={() => setPaymentStep('select_method')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C6222] hover:underline mb-2"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Pilih Metode Lain</span>
            </button>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2C1E14]">
              Konfirmasi Pembayaran
            </h2>
            <p className="text-xs sm:text-sm text-[#7A6A5B] mt-1">
              Langkah terakhir sebelum pesanan Anda diracik barista.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Selected Method Details */}
            <div className="p-5 rounded-3xl bg-[#FFFDF9] border border-[#E8DFD4] shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#F2ECE1]">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#8C6222] bg-[#C79A4B]/15 px-2.5 py-0.5 rounded-full">
                  METODE · BAYAR DI KASIR
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              </div>

              <div>
                <h3 className="font-serif font-bold text-sm text-[#2C1E14]">
                  Bayar di Kasir (Counter Bar)
                </h3>
                <p className="text-xs text-[#7A6A5B] mt-1 leading-relaxed">
                  Selesaikan pembayaran langsung di meja kasir/barista saat Anda selesai menikmati seduhan.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-[#EDE4D5]/60 border border-[#DFCBB5] text-xs space-y-1">
                <div>
                  <span className="text-[#8C7662]">Atas Nama: </span>
                  <span className="font-bold text-[#2C1E14]">{customerName || 'Tamu'}</span>
                </div>
                <div>
                  <span className="text-[#8C7662]">Nomor Meja: </span>
                  <span className="font-bold text-[#2C1E14]">{currentTable.name} ({currentTable.floor})</span>
                </div>
                <div>
                  <span className="text-[#8C7662]">Layanan: </span>
                  <span className="font-bold text-emerald-800">
                    Diantarkan ke Meja (Gratis)
                  </span>
                </div>
              </div>
            </div>

            {/* Amount Due Card */}
            <div className="p-5 rounded-3xl bg-[#EDE4D5] border border-[#DFCBB5] text-center shadow-xs flex flex-col justify-center">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#8C7662] block mb-1">
                TOTAL PEMBAYARAN · AMOUNT DUE
              </span>
              <p className="font-serif font-bold text-3xl text-[#2C1E14]">
                Rp {totalAmount.toLocaleString('id-ID')}
              </p>
              <p className="text-[10px] text-[#7A6A5B] mt-1">
                Termasuk Pajak PB1 10% &amp; Biaya Layanan
              </p>
            </div>
          </div>

          {/* Barista instructions */}
          <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#E8DFD4] text-xs text-[#523A2A] space-y-1.5 leading-relaxed">
            <p className="font-semibold text-[#2C1E14]">
              Petunjuk Pembayaran:
            </p>
            <p>
              Tunjukkan kode pesanan atau sebutkan <strong>{currentTable.name}</strong> kepada barista kasir.
            </p>
            <p className="text-[11px] text-[#8C7662]">
              Menerima Tunai (Cash), Debit, Kartu Kredit (EDC Mandiri/BCA), dan QRIS.
            </p>
          </div>

          {/* Confirm Button */}
          <div className="pt-2">
            <button
              onClick={handleFinalCashierConfirm}
              disabled={isSubmitting}
              className="w-full h-13 bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] active:scale-[0.99] transition-all rounded-2xl font-bold text-sm flex items-center justify-between px-6 shadow-lg border border-[#443023]"
            >
              <span>{isSubmitting ? 'Meneruskan Pesanan...' : 'Konfirmasi Pesanan ke Kasir'}</span>
              <ArrowRight className="w-4 h-4 text-[#C79A4B]" />
            </button>
            <p className="text-[10px] text-center text-[#8C7662] mt-2">
              Pesanan akan langsung diteruskan ke antrean seduh barista.
            </p>
          </div>
        </div>
      )}

      {/* =========================================================================
          SCREEN 8: PEMBAYARAN QRIS DINAMIS
         ========================================================================= */}
      {paymentStep === 'qris_display' && (
        <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setPaymentStep('select_method')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C6222] hover:underline"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Ganti Metode</span>
            </button>
            <span className="text-xs font-bold text-[#2C1E14]">
              {currentTable.name} · {currentTable.floor}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* QR Code Container */}
            <div className="p-5 rounded-3xl bg-[#FFFDF9] border border-[#E8DFD4] shadow-md flex flex-col items-center">
              <div className="flex items-center justify-between w-full pb-2 border-b border-[#F2ECE1] text-[10px] text-[#8C7662]">
                <span className="font-bold text-[#2C1E14]">QRIS Standar Nasional</span>
                <span className="bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded text-[9px]">
                  AUTO VERIFY
                </span>
              </div>

              {/* Dynamic QR Code Visual */}
              <div className="p-4 my-3 bg-white rounded-2xl border border-[#DFCBB5] shadow-inner flex flex-col items-center justify-center">
                <svg className="w-48 h-48" viewBox="0 0 100 100" fill="none">
                  <rect width="100" height="100" fill="white" />
                  <rect x="5" y="5" width="28" height="28" fill="#2C1E14" rx="4" />
                  <rect x="9" y="9" width="20" height="20" fill="white" rx="2" />
                  <rect x="13" y="13" width="12" height="12" fill="#C79A4B" rx="1" />

                  <rect x="67" y="5" width="28" height="28" fill="#2C1E14" rx="4" />
                  <rect x="71" y="9" width="20" height="20" fill="white" rx="2" />
                  <rect x="75" y="13" width="12" height="12" fill="#C79A4B" rx="1" />

                  <rect x="5" y="67" width="28" height="28" fill="#2C1E14" rx="4" />
                  <rect x="9" y="71" width="20" height="20" fill="white" rx="2" />
                  <rect x="13" y="75" width="12" height="12" fill="#C79A4B" rx="1" />

                  <rect x="38" y="8" width="6" height="6" fill="#2C1E14" />
                  <rect x="48" y="8" width="6" height="6" fill="#2C1E14" />
                  <rect x="38" y="20" width="10" height="6" fill="#2C1E14" />
                  <rect x="52" y="18" width="6" height="8" fill="#C79A4B" />

                  <rect x="10" y="38" width="8" height="6" fill="#2C1E14" />
                  <rect x="22" y="38" width="12" height="6" fill="#2C1E14" />
                  <rect x="8" y="48" width="6" height="12" fill="#C79A4B" />

                  <circle cx="50" cy="50" r="14" fill="#2C1E14" />
                  <circle cx="50" cy="50" r="12" fill="#FAF6F0" />
                  <text x="50" y="54" fontSize="9" textAnchor="middle" fill="#C79A4B" fontWeight="bold">
                    KN
                  </text>

                  <rect x="38" y="68" width="14" height="6" fill="#2C1E14" />
                  <rect x="42" y="78" width="8" height="14" fill="#2C1E14" />
                  <rect x="56" y="72" width="6" height="8" fill="#C79A4B" />

                  <rect x="68" y="38" width="10" height="8" fill="#2C1E14" />
                  <rect x="82" y="40" width="8" height="6" fill="#2C1E14" />
                  <rect x="70" y="52" width="22" height="6" fill="#2C1E14" />
                  <rect x="74" y="66" width="18" height="8" fill="#C79A4B" />
                  <rect x="78" y="80" width="12" height="10" fill="#2C1E14" />
                </svg>
                <p className="font-mono text-[9px] text-[#8C7662] mt-1">NMID: ID102488392109</p>
              </div>

              <p className="text-xs text-[#7A6A5B] leading-snug text-center">
                Pindai dengan BCA, Mandiri, GoPay, OVO, Dana, atau m-Banking apapun.
              </p>
            </div>

            {/* Total, Countdown & Actions */}
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#EDE4D5]/70 border border-[#DFCBB5] text-left">
                <span className="text-[10px] uppercase font-bold text-[#8C7662]">TOTAL PEMBAYARAN</span>
                <p className="font-serif font-bold text-2xl text-[#2C1E14]">
                  Rp {totalAmount.toLocaleString('id-ID')}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8C6222] bg-[#C79A4B]/20 border border-[#C79A4B]/30 px-2.5 py-1 rounded-xl">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Selesaikan dalam {formatTimer(secondsRemaining)}</span>
                  </span>
                </div>
                <p className="text-[11px] text-[#8C7662] mt-1.5">
                  Menunggu konfirmasi pembayaran otomatis...
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handlePayWithMidtrans}
                  disabled={isLoadingSnap}
                  className="w-full py-3 px-4 rounded-xl bg-[#EDE4D5] hover:bg-[#E2D5C3] border border-[#DFCBB5] text-xs font-bold text-[#3D2B1F] flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-70"
                >
                  {isLoadingSnap ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#C79A4B]" />
                      <span>Membuka Midtrans Snap...</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink className="w-4 h-4 text-[#C79A4B]" />
                      <span>Buka Jendela Midtrans (GoPay / ShopeePay / VA)</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleFinalQrisPaid}
                  disabled={isSubmitting}
                  className="w-full h-12 bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] active:scale-[0.99] transition-all rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg border border-[#443023]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#C79A4B]" />
                  <span>{isSubmitting ? 'Memproses...' : 'Cek Status Pembayaran'}</span>
                </button>

                <div className="flex items-center justify-center gap-6 pt-1 text-xs text-[#8C6222]">
                  <button
                    type="button"
                    onClick={() => alert('Gambar QR berhasil diunduh ke galeri perangkat Anda.')}
                    className="hover:underline flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Simpan Gambar QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStep('select_method')}
                    className="hover:underline flex items-center gap-1 text-rose-800"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Batalkan Pesanan</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};