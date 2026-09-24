'use client';

import React, { useState, useEffect } from 'react';
import { Order } from '@/lib/types';
import {
  Clock,
  Coffee,
  CheckCircle2,
  Bell,
  Receipt,
  Download,
  RotateCcw,
  Sparkles,
  ChevronRight,
  X,
  FileText,
  HelpCircle,
} from 'lucide-react';

interface OrderConfirmedScreenProps {
  order: Order | null;
  onOpenBaristaChat: () => void;
  onAddMoreItems: () => void;
  onRefreshOrder?: () => Promise<void> | void;
}

export const OrderConfirmedScreen: React.FC<OrderConfirmedScreenProps> = ({
  order,
  onOpenBaristaChat,
  onAddMoreItems,
  onRefreshOrder,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      if (onRefreshOrder) {
        await onRefreshOrder();
      }
    } finally {
      setTimeout(() => setIsRefreshing(false), 600);
    }
  };

  // Empty state if no active order is present
  if (!order) {
    return (
      <div className="pt-24 pb-16 px-5 max-w-md mx-auto min-h-[80vh] flex flex-col items-center justify-center text-center text-[#2C1E14]">
        <div className="w-20 h-20 rounded-3xl bg-[#EDE4D5] border border-[#DFCBB5] flex items-center justify-center text-[#8C6222] mb-5 shadow-xs">
          <Coffee className="w-9 h-9 text-[#8C6222]" />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#C79A4B] bg-[#C79A4B]/10 px-3 py-1 rounded-full border border-[#C79A4B]/20 mb-3">
          Kopi Nyapa
        </span>
        <h2 className="font-serif font-bold text-2xl text-[#2C1E14] mb-2">
          Belum Ada Pesanan Aktif
        </h2>
        <p className="text-xs text-[#7A6A5B] max-w-xs mb-6 leading-relaxed">
          Keranjang dan antrean Anda masih kosong. Pilihlah menu favorit Anda dari katalog untuk memesan hidangan kopi.
        </p>
        <button
          onClick={onAddMoreItems}
          className="px-6 py-3.5 bg-[#2C1E14] text-[#F7F1E8] rounded-2xl font-bold text-xs tracking-wider uppercase hover:bg-[#3D2B1F] transition-all shadow-md active:scale-95 flex items-center gap-2"
        >
          <Coffee className="w-4 h-4 text-[#C79A4B]" />
          <span>Jelajahi Katalog Menu</span>
        </button>
      </div>
    );
  }

  // 4 Stepper stages: 0 = Diterima (Menunggu Kasir), 1 = Diseduh, 2 = Siap, 3 = Disajikan
  const activeStep =
    order.status === 'received'
      ? 0
      : order.status === 'preparing'
      ? 1
      : order.status === 'ready'
      ? 2
      : order.status === 'completed'
      ? 3
      : 0;

  const [secondsLeft, setSecondsLeft] = useState(324); // 05:24 minutes
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [staffCalled, setStaffCalled] = useState(false);

  useEffect(() => {
    if (order.status !== 'received') {
      const timer = setInterval(() => {
        setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [order.status]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalItemsCount = (order.items || []).reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = order.total ?? order.totalAmount ?? 0;
  const subtotal = order.subtotal ?? Math.round(totalAmount / 1.1);
  const tax = order.tax ?? (totalAmount - subtotal);

  const handleCallStaff = () => {
    setStaffCalled(true);
    setTimeout(() => {
      alert('Staf kasir & barista telah menerima panggilan Anda dan akan segera menghampiri meja.');
    }, 200);
  };

  const stepsConfig = [
    { label: order.status === 'received' ? 'Menunggu Kasir' : 'Diterima', icon: CheckCircle2 },
    { label: 'Diseduh', icon: Coffee },
    { label: 'Siap', icon: Sparkles },
    { label: 'Disajikan', icon: CheckCircle2 },
  ];

  return (
    <div className="pt-24 md:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto min-h-screen text-[#2C1E14]">
      {/* 1. Status Banner */}
      <div className="mb-5 flex items-center justify-between px-4 py-2.5 rounded-full bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-medium text-[#2C1E14] shadow-xs">
        <div className="flex items-center gap-2.5 truncate mr-2">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C79A4B]"></span>
          </span>
          <span className="truncate font-medium">
            {order.status === 'received' && 'Status: Menunggu konfirmasi & proses kasir'}
            {order.status === 'preparing' && 'Status: Pesanan diterima · Sedang diseduh barista'}
            {order.status === 'ready' && 'Status: Seduhan siap dinikmati!'}
            {order.status === 'completed' && 'Status: Telah disajikan di meja'}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DFD0BD] hover:bg-[#D5C4AF] text-[#302116] text-[11px] font-bold transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            title="Klik untuk menyegarkan status pesanan"
          >
            <RotateCcw className={`w-3.5 h-3.5 text-[#302116] ${isRefreshing ? 'animate-spin text-[#C79A4B]' : ''}`} />
            <span>{isRefreshing ? 'Memuat...' : 'Refresh Status'}</span>
          </button>
          <span className="hidden sm:inline font-mono text-[10px] text-[#8C7662]">Live POS</span>
        </div>
      </div>

      {/* 2. Order Header */}
      <div className="text-center mb-6 md:mb-8">
        <span className="font-mono text-xs font-bold tracking-widest text-[#8C6222] bg-[#C79A4B]/20 border border-[#C79A4B]/30 px-3.5 py-1 rounded-full uppercase inline-block">
          NO. PESANAN {order.orderNumber.startsWith('#') ? order.orderNumber : `#${order.orderNumber}`}
        </span>
        <h1 className="font-serif font-bold text-2xl sm:text-4xl text-[#2C1E14] mt-2.5 mb-1">
          {order.status === 'received' ? 'Pesanan Terkirim ke Kasir' : 'Pesanan Mulai Diseduh'}
        </h1>
        <p className="text-xs sm:text-sm text-[#7A6A5B]">
          {order.table || 'Meja 04'} · {order.floor || 'Area Utama'}
        </p>
      </div>

      {/* 3. Four-Step Stepper (Spacious on Desktop) */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#FFFDF9] border border-[#E8DFD4] shadow-xs mb-6">
        <div className="grid grid-cols-4 gap-2 text-center relative">
          {stepsConfig.map((st, idx) => {
            const isCompleted = activeStep > idx;
            const isCurrent = activeStep === idx;
            const IconComp = st.icon;

            return (
              <div key={idx} className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm mb-2 transition-all ${
                    isCurrent
                      ? 'bg-[#C79A4B] text-[#2C1E14] shadow-md ring-4 ring-[#C79A4B]/25 animate-pulse'
                      : isCompleted
                      ? 'bg-[#2C1E14] text-[#C79A4B] shadow-xs'
                      : 'bg-[#EDE4D5] text-[#8C7662]'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
                  ) : isCurrent ? (
                    <IconComp className="w-5 h-5 sm:w-6 sm:h-6" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>
                <span
                  className={`text-[11px] sm:text-xs font-bold ${
                    isCurrent
                      ? 'text-[#C79A4B]'
                      : isCompleted
                      ? 'text-[#2C1E14]'
                      : 'text-[#8C7662]'
                  }`}
                >
                  {st.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Barista note callout */}
        <div className="mt-4 pt-3.5 border-t border-[#F2ECE1] flex items-center justify-center gap-2 text-xs sm:text-sm text-[#523A2A]">
          <Coffee className="w-4 h-4 text-[#C79A4B] shrink-0" />
          <span>
            {activeStep === 0 && 'Pesanan sedang menunggu persetujuan kasir di bar counter.'}
            {activeStep === 1 && (
              <>
                Sedang ditimbang &amp; diracik teliti oleh <strong>{order.baristaName || 'Barista Arya'}</strong>
              </>
            )}
            {activeStep === 2 && 'Seduhan telah siap dan dalam perjalanan ke meja Anda.'}
            {activeStep === 3 && 'Nikmati secangkir seduhan lezat Kopi Nyapa.'}
          </span>
        </div>
      </div>

      {/* 4. Desktop 2-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Column: Extraction / Timer Status & Actions (7 cols) */}
        <div className="md:col-span-7 space-y-4">
          {/* Notification: Tunggu untuk diproses kasir (Shown when status is received) */}
          {order.status === 'received' && (
            <div className="p-5 sm:p-6 rounded-3xl bg-[#FFFDF9] border-2 border-amber-500/40 shadow-sm text-center space-y-3 relative overflow-hidden animate-in fade-in">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-[#C79A4B] to-amber-500 animate-pulse" />
              
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 text-amber-900 flex items-center justify-center shadow-xs">
                <Clock className="w-7 h-7 text-[#8C6222] animate-pulse" />
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/20 text-[#8C6222] text-[10px] font-bold uppercase tracking-wider mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                  <span>Menunggu Konfirmasi Kasir</span>
                </div>
                <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#2C1E14]">
                  Tunggu untuk diproses kasir...
                </h2>
                <p className="text-xs sm:text-sm text-[#7A6A5B] max-w-md mx-auto mt-2 leading-relaxed">
                  {order.paymentMethod === 'cashier'
                    ? 'Pesanan Anda telah tercatat. Silakan menuju meja kasir untuk menyelesaikan pembayaran atau tunggu staf kami. Barista akan langsung mulai menyeduh segera setelah pesanan di-accept oleh kasir.'
                    : 'Pesanan Anda telah diterima sistem. Kasir sedang memverifikasi pesanan Anda. Halaman ini akan otomatis beralih saat pesanan mulai diseduh.'}
                </p>
              </div>

              <div className="pt-2 border-t border-[#F2ECE1] flex items-center justify-center gap-2 text-xs font-semibold text-[#8C6222]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C79A4B] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C79A4B]"></span>
                </span>
                <span>Sinkronisasi Real-time dengan Kasir &amp; Dapur</span>
              </div>
            </div>
          )}

          {/* Extraction Timer Box / Waiting Box */}
          {order.status === 'received' ? (
            <div className="p-5 sm:p-6 rounded-3xl bg-[#EDE4D5]/70 border border-[#DFCBB5] text-center shadow-xs space-y-3">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#8C7662] block mb-1">
                ANTREAN SEDUHAN
              </span>
              <div className="font-serif font-bold text-2xl text-[#2C1E14] tracking-tight my-1">
                Menunggu Accept Kasir
              </div>
              <p className="text-xs text-[#7A6A5B]">
                Estimasi ekstraksi: ~5 menit setelah tiket disetujui di kasir/admin
              </p>

              <div className="pt-2 flex justify-center">
                <button
                  onClick={handleManualRefresh}
                  disabled={isRefreshing}
                  className="px-6 py-2.5 rounded-2xl bg-[#2C1E14] hover:bg-[#3D2B1F] text-[#F7F1E8] text-xs font-bold flex items-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-60 border border-[#C79A4B]/40"
                >
                  <RotateCcw className={`w-3.5 h-3.5 text-[#C79A4B] ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>{isRefreshing ? 'Menyinkronkan ke Kasir...' : 'Cek Status Kasir & Seduh (Refresh)'}</span>
                </button>
              </div>

              <p className="text-xs text-[#8C6222] italic pt-3 border-t border-[#DFCBB5]/60 max-w-sm mx-auto leading-relaxed">
                &ldquo;Setiap cangkir diseduh segar sesaat setelah tiket pesanan disetujui.&rdquo;
              </p>
            </div>
          ) : (
            <div className="p-6 rounded-3xl bg-[#EDE4D5] border border-[#DFCBB5] text-center shadow-xs">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#8C7662]">
                  PERKIRAAN WAKTU EKSTRAKSI
                </span>
                <button
                  onClick={handleManualRefresh}
                  disabled={isRefreshing}
                  className="flex items-center gap-1.5 text-xs font-bold text-[#8C6222] hover:text-[#302116] cursor-pointer"
                >
                  <RotateCcw className={`w-3 h-3 ${isRefreshing ? 'animate-spin text-[#C79A4B]' : ''}`} />
                  <span>{isRefreshing ? 'Sinkron...' : 'Refresh'}</span>
                </button>
              </div>
              <div className="font-serif font-bold text-4xl sm:text-5xl text-[#2C1E14] tracking-tight my-2">
                {formatTimer(secondsLeft)} <span className="text-base font-normal text-[#8C7662]">MENIT</span>
              </div>
              <p className="text-xs sm:text-sm text-[#7A6A5B]">
                {activeStep === 1 && `Sedang diracik oleh ${order.baristaName || 'Barista Arya'}`}
                {activeStep === 2 && 'Seduhan telah selesai & siap diambil/diantar'}
                {activeStep === 3 && 'Pesanan telah disajikan'}
              </p>
              <p className="text-xs text-[#8C6222] italic mt-4 pt-3 border-t border-[#DFCBB5]/60 max-w-sm mx-auto leading-relaxed">
                &ldquo;Seduhan pour-over lambat membutuhkan ketenangan agar profil rasa terlepas sempurna.&rdquo;
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3 pt-1">
            <button
              onClick={handleCallStaff}
              className={`w-full py-3.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-sm ${
                staffCalled
                  ? 'bg-[#2C1E14] text-[#C79A4B]'
                  : 'bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F]'
              }`}
            >
              <Bell className="w-4 h-4 text-[#C79A4B]" />
              <span>{staffCalled ? 'Staf Sedang Menuju Meja Anda' : 'Panggil Staf'}</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowReceiptModal(true)}
                className="py-3 rounded-2xl border border-[#DFCBB5] bg-[#EDE4D5]/60 hover:bg-[#EDE4D5] text-xs sm:text-sm font-semibold text-[#2C1E14] flex items-center justify-center gap-1.5 transition-colors"
              >
                <Receipt className="w-4 h-4 text-[#C79A4B]" />
                <span>Lihat Struk Digital</span>
              </button>
              <button
                onClick={onAddMoreItems}
                className="py-3 rounded-2xl border border-[#DFCBB5] bg-[#EDE4D5]/60 hover:bg-[#EDE4D5] text-xs sm:text-sm font-semibold text-[#8C6222] flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Pesan Menu Lain</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Rincian Pesanan (Items List) (5 cols) */}
        <div className="md:col-span-5 md:sticky md:top-24">
          <div className="p-5 sm:p-6 rounded-3xl bg-[#FFFDF9] border border-[#E8DFD4] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#F2ECE1]">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#2C1E14] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
                RINCIAN PESANAN
              </h2>
              <span className="text-xs text-[#8C7662] font-semibold">
                {totalItemsCount} POS HIDANGAN
              </span>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {order.items.map((item, idx) => {
                const name = (item as any).name || item.menuItem?.name || 'Menu Kopi Nyapa';
                const price = (item as any).price ?? item.unitPrice ?? item.menuItem?.price ?? 0;
                const notes = (item as any).notes || item.specialInstructions || 'Standar Seduhan Kopi Nyapa';
                return (
                  <div key={idx} className="flex items-start justify-between text-xs sm:text-sm">
                    <div className="pr-2">
                      <p className="font-semibold text-[#2C1E14]">
                        {item.quantity}x {name}
                      </p>
                      <p className="text-[11px] text-[#7A6A5B]">
                        {notes}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-[#2C1E14] shrink-0">
                      Rp {(price * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Totals */}
            <div className="pt-3 border-t border-[#F2ECE1] space-y-1.5 text-xs text-[#523A2A]">
              <div className="flex justify-between">
                <span>Subtotal Pesanan</span>
                <span className="font-mono">Rp {subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Pajak PB1 (10%)</span>
                <span className="font-mono">Rp {tax.toLocaleString('id-ID')}</span>
              </div>
              <div className="pt-2 border-t border-[#F2ECE1] flex items-center justify-between">
                <span className="font-bold text-sm text-[#2C1E14]">Total Pembayaran</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                    {order.paymentMethod === 'online' ? 'QRIS LUNAS' : 'BAYAR DI KASIR'}
                  </span>
                  <span className="font-serif font-bold text-lg text-[#C79A4B]">
                    Rp {totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SCREEN 9: MODAL STRUK DIGITAL ELEKTRONIK (NOTA SELESAI / ENJOY)
         ========================================================================= */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#23170F]/70 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-sm bg-[#FAF6F0] rounded-3xl p-6 shadow-2xl border border-[#DFCBB5] animate-scale-in text-[#2C1E14]">
            {/* Close */}
            <button
              onClick={() => setShowReceiptModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#EDE4D5] flex items-center justify-center text-[#7A6A5B] hover:text-[#2C1E14]"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Receipt Content matching Screen 9 */}
            <div className="text-center pb-4 border-b border-dashed border-[#DFCBB5]">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-[#C79A4B]/60 mx-auto mb-2 bg-[#23170F]">
                <img src="/images/logo.png" alt="Logo" className="w-full h-full object-cover scale-110" />
              </div>
              <h3 className="font-serif font-bold text-lg text-[#2C1E14]">
                KOPI NYAPA
              </h3>
              <p className="text-[10px] uppercase tracking-widest text-[#8C7662]">
                KODE PESANAN {order.orderNumber.startsWith('#') ? order.orderNumber : `#${order.orderNumber}`}
              </p>
              <span className="inline-block mt-2 text-[9px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                SELESAI · Santap di Tempat
              </span>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-2 py-3 border-b border-dashed border-[#DFCBB5] text-[10px] text-[#523A2A]">
              <div>
                <span className="text-[#8C7662] block">WAKTU PESANAN:</span>
                <span className="font-bold">Hari ini, 10:08 WIB</span>
              </div>
              <div>
                <span className="text-[#8C7662] block">NOMOR MEJA:</span>
                <span className="font-bold">{order.table || 'Meja 04'}</span>
              </div>
              <div>
                <span className="text-[#8C7662] block">PENYEDU:</span>
                <span className="font-bold">Barista Ari</span>
              </div>
              <div>
                <span className="text-[#8C7662] block">METODE BAYAR:</span>
                <span className="font-bold">{order.paymentMethod === 'online' ? 'QRIS Dinamis' : 'Bayar Kasir'}</span>
              </div>
            </div>

            {/* Items */}
            <div className="py-3 border-b border-dashed border-[#DFCBB5] space-y-2 text-xs">
              {order.items.map((it, i) => {
                const name = (it as any).name || it.menuItem?.name || 'Menu Kopi Nyapa';
                const price = (it as any).price ?? it.unitPrice ?? it.menuItem?.price ?? 0;
                return (
                  <div key={i} className="flex justify-between">
                    <span>{it.quantity}x {name}</span>
                    <span className="font-mono">Rp {(price * it.quantity).toLocaleString('id-ID')}</span>
                  </div>
                );
              })}
            </div>

            {/* Calculations */}
            <div className="py-3 space-y-1 text-xs border-b border-dashed border-[#DFCBB5] text-[#523A2A]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>Rp {subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Pajak Restoran PB1 (10%)</span>
                <span>Rp {tax.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Biaya Layanan</span>
                <span className="text-emerald-800 font-semibold">Gratis</span>
              </div>
              <div className="pt-2 flex justify-between font-bold text-sm text-[#2C1E14]">
                <span>TOTAL AKHIR:</span>
                <span className="font-serif text-base text-[#C79A4B]">
                  Rp {totalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Footer Quote */}
            <div className="text-center pt-3 pb-4">
              <p className="text-[10px] text-[#8C7662] italic">
                KOPI NYAPA · &ldquo;Rasa terbaik dalam setiap cangkir.&rdquo;
              </p>
            </div>

            {/* Download & Reorder Buttons matching Screen 9 */}
            <div className="flex gap-2">
              <button
                onClick={() => alert('Struk digital Kopi Nyapa berhasil diunduh dalam format PDF.')}
                className="flex-1 py-2.5 rounded-xl border border-[#DFCBB5] bg-white hover:bg-[#EDE4D5] text-xs font-bold text-[#2C1E14] flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#C79A4B]" />
                <span>Unduh PDF</span>
              </button>
              <button
                onClick={() => {
                  setShowReceiptModal(false);
                  onAddMoreItems();
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Pesan Ulang</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};