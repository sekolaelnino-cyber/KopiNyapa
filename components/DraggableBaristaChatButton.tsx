'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Coffee } from 'lucide-react';

interface DraggableBaristaChatButtonProps {
  onOpen: () => void;
  unreadCount?: number;
  currentView?: string;
}

export const DraggableBaristaChatButton: React.FC<DraggableBaristaChatButtonProps> = ({
  onOpen,
  unreadCount = 0,
  currentView,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  // When on payment screen, tuck higher up so it never obstructs the checkout button
  const isPayment = currentView === 'payment';

  return (
    <motion.div
      drag
      dragMomentum={false}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={() => {
        // Prevent click trigger right after finishing a drag gesture
        setTimeout(() => setIsDragging(false), 120);
      }}
      initial={{ x: 0, y: 0 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className={`fixed z-40 touch-none select-none cursor-grab active:cursor-grabbing ${
        isPayment
          ? 'bottom-24 right-4 md:bottom-8 md:right-8'
          : 'bottom-20 right-4 md:bottom-8 md:right-8'
      }`}
      style={{ touchAction: 'none' }}
    >
      <button
        type="button"
        onClick={() => {
          if (!isDragging) {
            onOpen();
          }
        }}
        className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#2C1E14] via-[#3D2B1F] to-[#1A120C] text-[#F7F1E8] shadow-2xl border-2 border-[#C79A4B]/80 flex items-center justify-center group transition-shadow hover:shadow-[0_0_20px_rgba(199,154,75,0.4)] cursor-pointer"
        aria-label="Tanya Barista (Bisa Digeser)"
        title="Tanya Barista (Tekan untuk Chat, Tahan & Geser untuk Memindahkan)"
      >
        {/* Pulsing Green Online Indicator */}
        <span className="absolute top-0 right-0 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-[#2C1E14]"></span>
        </span>

        {/* Coffee Icon */}
        <Coffee className="w-5 h-5 text-[#C79A4B] group-hover:rotate-12 transition-transform" />

        {/* Unread badge if any */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -left-1 px-1.5 py-0.2 rounded-full bg-rose-600 text-white font-bold text-[9px] shadow-sm">
            {unreadCount}
          </span>
        )}
      </button>
    </motion.div>
  );
};
