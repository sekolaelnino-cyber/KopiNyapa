'use client';

import React from 'react';
import { TableInfo } from '@/lib/types';

interface TableSelectModalProps {
  tables: TableInfo[];
  isOpen: boolean;
  onClose: () => void;
  currentTable: TableInfo;
  onSelectTable: (table: TableInfo) => void;
}

export const TableSelectModal: React.FC<TableSelectModalProps> = ({
  tables,
  isOpen,
  onClose,
  currentTable,
  onSelectTable,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#3d2b1f]/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-sm bg-[#ffffff] rounded-3xl p-6 shadow-2xl border border-[#e0d3c0]/40 animate-scale-in">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#c79a4b] text-[22px]">
              table_restaurant
            </span>
            <h3 className="font-headline font-bold text-lg text-[#3d2b1f]">
              Pilih Nomor Meja
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f0e4d3] flex items-center justify-center text-[#7a6a5b] hover:bg-[#f0e4d3]"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <p className="text-xs text-[#7a6a5b] mb-4">
          Pastikan nomor meja sesuai dengan posisi tempat duduk Anda agar barista dapat mengantarkan pesanan dengan tepat.
        </p>

        <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
          {tables.map((t) => {
            const isSelected = t.id === currentTable.id;
            return (
              <div
                key={t.id}
                onClick={() => {
                  onSelectTable(t);
                  onClose();
                }}
                className={`p-3.5 rounded-2xl cursor-pointer border transition-all flex items-center justify-between ${
                  isSelected
                    ? 'border-[#3d2b1f] bg-[#c79a4b]/30 ring-1 ring-[#3d2b1f] shadow-sm'
                    : 'border-[#e0d3c0] bg-[#f7f1e8] hover:bg-[#f0e4d3]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-headline font-bold text-sm text-[#3d2b1f]">
                      {t.name}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-[#c79a4b]/70 text-[#3d2b1f]">
                      {t.floor}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#7a6a5b] mt-0.5">{t.area}</p>
                </div>

                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    isSelected ? 'bg-[#3d2b1f] text-white' : 'border border-[#e0d3c0]'
                  }`}
                >
                  {isSelected && (
                    <span className="material-symbols-outlined text-[14px]">check</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};