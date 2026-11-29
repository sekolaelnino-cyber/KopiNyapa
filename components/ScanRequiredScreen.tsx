'use client';

import React from 'react';
import { TableInfo } from '@/lib/types';
import {
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface ScanRequiredScreenProps {
  tables?: TableInfo[];
}

export const ScanRequiredScreen: React.FC<ScanRequiredScreenProps> = () => {
  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2C1E14] flex flex-col justify-between relative overflow-hidden select-none">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#C79A4B]/15 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-32 w-80 h-80 bg-[#E8DFD4]/80 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 right-1/4 w-72 h-72 bg-[#C79A4B]/10 rounded-full blur-3xl" />
      </div>

      {/* Top Navbar */}
      <header className="w-full max-w-5xl mx-auto px-5 py-5 flex items-center justify-center sm:justify-start">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl overflow-hidden border border-[#C79A4B]/60 shadow-sm bg-[#23170F]">
            <img src="/images/logo.png" alt="Logo Kopi Nyapa" className="w-full h-full object-cover scale-110" />
          </div>
          <div>
            <h1 className="font-serif font-bold text-base text-[#2C1E14] leading-tight">
              KOPI NYAPA
            </h1>
            <p className="text-[10px] text-[#C79A4B] uppercase tracking-widest font-semibold">
              Artisan Brew &amp; Quiet Space
            </p>
          </div>
        </div>
      </header>

      {/* Main Content Hero */}
      <main className="w-full max-w-md mx-auto px-5 py-6 my-auto flex flex-col items-center text-center">
        {/* Animated Scanner Graphic */}
        <div className="relative mb-6">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-[#EDE4D5] border-2 border-[#DFCBB5] shadow-xl flex items-center justify-center relative overflow-hidden group">
            {/* Background QR pattern preview */}
            <QrCode className="w-16 h-16 sm:w-20 sm:h-20 text-[#2C1E14] opacity-85" />
            
            {/* Animated Laser Scanning Beam */}
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#C79A4B] to-transparent shadow-[0_0_12px_#C79A4B] animate-[bounce_2.5s_infinite]" />

            {/* Corner Markers */}
            <span className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#C79A4B]" />
            <span className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#C79A4B]" />
            <span className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[#C79A4B]" />
            <span className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#C79A4B]" />
          </div>

          <div className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md border-2 border-[#FAF6F0]">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        {/* Security badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C79A4B]/15 text-[#8C6222] text-[11px] font-bold uppercase tracking-wider border border-[#C79A4B]/30 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-[#C79A4B]" />
          <span>Keamanan Sesi Meja Dinamis</span>
        </div>

        {/* Headline */}
        <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#2C1E14] mb-2 leading-tight">
          Silakan Pindai Barcode QR di Meja Anda
        </h2>

        {/* Narrative description */}
        <p className="text-xs sm:text-sm text-[#7A6A5B] leading-relaxed max-w-sm mb-6">
          Untuk menjaga keamanan transaksi dan ketepatan penyajian kopi, pemesanan diwajibkan melalui barcode QR di masing-masing meja. Sesi akan diulang otomatis setiap kali pesanan selesai disajikan.
        </p>

        {/* 3 Steps Guide */}
        <div className="w-full bg-[#FFFDF9] rounded-2xl border border-[#E8DFD4] p-4 text-left shadow-xs mb-2 space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-[#EDE4D5] text-[#2C1E14] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              1
            </div>
            <div>
              <p className="text-xs font-bold text-[#2C1E14]">Arahkan Kamera HP ke Meja</p>
              <p className="text-[11px] text-[#7A6A5B]">Scan kartu akrilik barcode yang tersedia di atas meja Anda.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-[#EDE4D5] text-[#2C1E14] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              2
            </div>
            <div>
              <p className="text-xs font-bold text-[#2C1E14]">Pilih &amp; Bayar Menu Favorit</p>
              <p className="text-[11px] text-[#7A6A5B]">Katalog menu otomatis terhubung ke nomor meja Anda.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-[#EDE4D5] text-[#2C1E14] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              3
            </div>
            <div>
              <p className="text-xs font-bold text-[#2C1E14]">Sesi Otomatis Ditutup Setelah Sampai</p>
              <p className="text-[11px] text-[#7A6A5B]">Saat barista menyajikan hidangan, sesi berakhir aman untuk tamu berikutnya.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-4 px-5 text-center text-[10px] text-[#8C7662] border-t border-[#E8DFD4]">
        <p>Kopi Nyapa © {new Date().getFullYear()} · Sesi Meja Dinamis &amp; Terproteksi</p>
      </footer>
    </div>
  );
};
