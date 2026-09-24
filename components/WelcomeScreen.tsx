'use client';

import React from 'react';
import { LOGO_URL } from '@/lib/constants';
import { TableInfo } from '@/lib/types';

interface WelcomeScreenProps {
  currentTable: TableInfo;
  onStartOrder: () => void;
  onOpenTableSelect: () => void;
  onShowWifiModal: () => void;
  onOpenDrawer: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  currentTable,
  onStartOrder,
  onOpenTableSelect,
  onShowWifiModal,
  onOpenDrawer,
}) => {
  return (
    <div className="relative min-h-[90vh] flex flex-col justify-between items-center px-5 py-8 max-w-4xl mx-auto overflow-hidden">
      {/* Ambient background — warm cream/gold tones */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-[#c79a4b]/12 rounded-full blur-3xl floating-accent" />
        <div
          className="absolute top-1/2 -left-20 w-80 h-80 bg-[#f0e4d3]/70 rounded-full blur-3xl floating-accent"
          style={{ animationDelay: '-2s' }}
        />
        <div className="absolute -bottom-20 right-1/4 w-72 h-72 bg-[#c79a4b]/8 rounded-full blur-3xl" />
      </div>

      {/* Top bar: hamburger (satu-satunya navigasi) + Ganti Meja */}
      <div className="w-full max-w-2xl flex justify-between items-center">
        <button
          id="header-menu-btn"
          onClick={onOpenDrawer}
          className="w-10 h-10 rounded-full bg-[#f0e4d3] hover:bg-[#e8d9c4] border border-[#e0d3c0] flex items-center justify-center text-[#3d2b1f]"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>

        <button
          onClick={onOpenTableSelect}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f0e4d3] hover:bg-[#e8d9c4] text-[#3d2b1f] text-xs font-semibold tracking-wide transition-all border border-[#e0d3c0]"
        >
          <span className="material-symbols-outlined text-[16px] text-[#c79a4b]">table_restaurant</span>
          <span>Ganti Meja</span>
        </button>
      </div>

      {/* Main content */}
      <div className="w-full max-w-md flex flex-col items-center text-center my-auto py-4">
        {/* Logo — tetap logo lama sesuai permintaan */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-32 h-32 md:w-36 md:h-36 mb-5 p-1.5 bg-[#f0e4d3] rounded-full shadow-[0_18px_44px_rgba(61,43,31,0.16)] border border-[#e0d3c0] flex items-center justify-center overflow-hidden hover:scale-105 transition-transform duration-500">
            <img
              src={LOGO_URL}
              alt="Kopi Nyapa Logo"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <h1 className="font-headline text-[30px] md:text-[34px] font-semibold text-[#3d2b1f]">
            Kopi Nyapa
          </h1>
          <p className="text-[11px] tracking-[0.22em] text-[#c79a4b] uppercase font-semibold mt-1.5">
            Kopi Terbaik &amp; Suasana Nyaman
          </p>
        </div>

        {/* Table identity */}
        <div className="flex flex-col items-center mb-9">
          <button
            id="welcome-table-pill"
            onClick={onOpenTableSelect}
            className="inline-flex items-center space-x-2 px-5 py-2 rounded-full bg-[#c79a4b]/18 text-[#3d2b1f] mb-5 border border-[#c79a4b]/40 hover:bg-[#c79a4b]/28 active:scale-95 transition-all group"
          >
            <span className="material-symbols-outlined text-[18px] text-[#c79a4b]">location_on</span>
            <span className="font-semibold text-xs tracking-wider uppercase">{currentTable.floor}</span>
            <span className="material-symbols-outlined text-[14px] opacity-60 group-hover:translate-x-0.5 transition-transform">
              swap_horiz
            </span>
          </button>

          <h2 className="font-headline text-[26px] md:text-3xl font-semibold text-[#3d2b1f] leading-tight">
            {currentTable.name.includes('Meja') ? (
              <>
                {currentTable.name.replace(/\d+/g, '')}{' '}
                <span className="text-[#3d2b1f] font-bold">{currentTable.id}</span>
              </>
            ) : (
              currentTable.name
            )}
          </h2>

          {/* Tagline serif italic sesuai desain */}
          <p className="font-headline italic text-[17px] text-[#4a3324] mt-4 leading-snug max-w-[300px]">
            Nikmat dalam setiap tegukan
          </p>

          <p className="mt-3 text-[#7a6a5b] text-sm max-w-[310px] leading-relaxed">
            Pesan kopi Anda dengan tenang tanpa harus meninggalkan kenyamanan kursi Anda.
          </p>
        </div>

        {/* Feature icons */}
        <div className="mb-8 flex justify-center items-center space-x-7 text-[#7a6a5b]">
          <button
            onClick={onShowWifiModal}
            className="flex flex-col items-center hover:text-[#3d2b1f] transition-colors"
          >
            <span className="w-10 h-10 mb-2 rounded-full border border-[#e0d3c0] bg-[#f0e4d3]/60 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#3d2b1f] text-[19px]">wifi</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider">Free Wi-Fi</span>
          </button>

          <div className="flex flex-col items-center">
            <span className="w-10 h-10 mb-2 rounded-full border border-[#e0d3c0] bg-[#f0e4d3]/60 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#3d2b1f] text-[19px]">payments</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider">Cashless</span>
          </div>

          <div className="flex flex-col items-center">
            <span className="w-10 h-10 mb-2 rounded-full border border-[#e0d3c0] bg-[#f0e4d3]/60 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#3d2b1f] text-[19px]">ac_unit</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider">Full AC</span>
          </div>
        </div>

        {/* CTA */}
        <div className="w-full max-w-sm px-2">
          <button
            id="start-order-btn"
            onClick={onStartOrder}
            className="group relative w-full py-4 md:py-[18px] rounded-full bg-[#3d2b1f] text-[#f7f1e8] font-semibold flex items-center justify-center space-x-3 shadow-lg shadow-[#3d2b1f]/20 hover:bg-[#4a3324] hover:scale-[1.02] active:scale-95 transition-all duration-300"
          >
            <span className="tracking-[0.18em] uppercase text-sm">Start Order</span>
            <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full py-6 text-center">
        <p className="text-[10px] text-[#c79a4b] tracking-[0.28em] uppercase font-semibold">
          Tunggu Sejenak, Nikmati Suasananya
        </p>
      </footer>
    </div>
  );
};