'use client';

import React from 'react';

export type NavTab = 'menu' | 'brew' | 'bag' | 'sanctuary';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  cartCount: number;
  hasActiveOrder?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  cartCount,
  hasActiveOrder = false,
}) => {
  return (
    <nav
      id="bottom-nav-bar"
      className="fixed bottom-0 left-0 w-full z-40 bg-[#FAF6F0]/95 backdrop-blur-md border-t border-[#E8DFD4] shadow-[0_-8px_24px_rgba(44,30,20,0.06)] select-none md:hidden"
    >
      <div className="flex justify-around items-center px-4 max-w-md mx-auto h-16 pb-safe">
        {/* 1. Menu */}
        <button
          id="nav-tab-menu"
          onClick={() => onSelectTab('menu')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-200 ${
            activeTab === 'menu'
              ? 'text-[#2C1E14] font-bold'
              : 'text-[#8C7662] hover:text-[#2C1E14]'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              activeTab === 'menu' ? 'material-symbols-outlined-fill' : ''
            }`}
          >
            local_cafe
          </span>
          <span className="text-[10px] tracking-wider mt-0.5">Menu</span>
          {activeTab === 'menu' && (
            <div className="w-1.5 h-1.5 bg-[#2C1E14] rounded-full mt-0.5"></div>
          )}
        </button>

        {/* 2. Brew (Status Seduhan Langsung) */}
        <button
          id="nav-tab-brew"
          onClick={() => onSelectTab('brew')}
          className={`flex flex-col items-center justify-center flex-1 py-1 relative transition-all duration-200 ${
            activeTab === 'brew'
              ? 'text-[#2C1E14] font-bold'
              : 'text-[#8C7662] hover:text-[#2C1E14]'
          }`}
        >
          <div className="relative">
            <span
              className={`material-symbols-outlined text-[22px] ${
                activeTab === 'brew' ? 'material-symbols-outlined-fill' : ''
              }`}
            >
              hourglass_top
            </span>
            {hasActiveOrder && (
              <span className="absolute -top-0.5 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C79A4B]"></span>
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-wider mt-0.5">Brew</span>
          {activeTab === 'brew' && (
            <div className="w-1.5 h-1.5 bg-[#2C1E14] rounded-full mt-0.5"></div>
          )}
        </button>

        {/* 3. Bag (Keranjang) */}
        <button
          id="nav-tab-bag"
          onClick={() => onSelectTab('bag')}
          className={`flex flex-col items-center justify-center flex-1 py-1 relative transition-all duration-200 ${
            activeTab === 'bag'
              ? 'text-[#2C1E14] font-bold'
              : 'text-[#8C7662] hover:text-[#2C1E14]'
          }`}
        >
          <div className="relative">
            <span
              className={`material-symbols-outlined text-[22px] ${
                activeTab === 'bag' ? 'material-symbols-outlined-fill' : ''
              }`}
            >
              shopping_bag
            </span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#2C1E14] text-[#F7F1E8] text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold shadow-sm">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-wider mt-0.5">Bag</span>
          {activeTab === 'bag' && (
            <div className="w-1.5 h-1.5 bg-[#2C1E14] rounded-full mt-0.5"></div>
          )}
        </button>

        {/* 4. Sanctuary (Riwayat & Profil) */}
        <button
          id="nav-tab-sanctuary"
          onClick={() => onSelectTab('sanctuary')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-200 ${
            activeTab === 'sanctuary'
              ? 'text-[#2C1E14] font-bold'
              : 'text-[#8C7662] hover:text-[#2C1E14]'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              activeTab === 'sanctuary' ? 'material-symbols-outlined-fill' : ''
            }`}
          >
            spa
          </span>
          <span className="text-[10px] tracking-wider mt-0.5">Sanctuary</span>
          {activeTab === 'sanctuary' && (
            <div className="w-1.5 h-1.5 bg-[#2C1E14] rounded-full mt-0.5"></div>
          )}
        </button>
      </div>
    </nav>
  );
};
