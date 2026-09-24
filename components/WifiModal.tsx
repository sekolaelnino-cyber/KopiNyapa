'use client';

import React, { useState } from 'react';

interface WifiModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WifiModal: React.FC<WifiModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const wifiSsid = 'KopiNyapa_5G';
  const wifiPass = 'kopinyapa2024';

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(wifiPass);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#3d2b1f]/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-sm bg-[#ffffff] rounded-3xl p-6 shadow-2xl border border-[#e0d3c0]/40 text-center animate-scale-in">
        <div className="w-12 h-12 bg-[#c79a4b] text-[#3d2b1f] rounded-2xl flex items-center justify-center mx-auto mb-3">
          <span className="material-symbols-outlined text-[24px]">wifi</span>
        </div>
        <h3 className="font-headline text-lg font-bold text-[#3d2b1f]">
          Free High-Speed Wi-Fi
        </h3>
        <p className="text-xs text-[#7a6a5b] mt-0.5 mb-5">
          Nikmati koneksi internet cepat & stabil untuk fokus bekerja atau bersantai.
        </p>

        <div className="bg-[#f7f1e8] p-4 rounded-2xl border border-[#e0d3c0] text-left space-y-3 mb-5">
          <div>
            <p className="text-[10px] uppercase font-bold text-[#7a6a5b] tracking-wider">
              Network (SSID)
            </p>
            <p className="font-headline font-bold text-sm text-[#3d2b1f]">{wifiSsid}</p>
          </div>
          <div className="pt-2 border-t border-[#f0e4d3] flex justify-between items-center">
            <div>
              <p className="text-[10px] uppercase font-bold text-[#7a6a5b] tracking-wider">
                Password
              </p>
              <p className="font-mono font-bold text-sm text-[#c79a4b]">{wifiPass}</p>
            </div>
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-[#f0e4d3] hover:bg-[#e0d3c0] text-[#3d2b1f] rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[14px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Tersalin' : 'Salin'}</span>
            </button>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-[#3d2b1f] text-white rounded-full font-bold text-xs uppercase tracking-widest hover:bg-[#4a3324] active:scale-95 transition-all shadow-md"
        >
          Tutup
        </button>
      </div>
    </div>
  );
};