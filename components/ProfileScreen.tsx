'use client';

import React, { useState } from 'react';
import { Order, TableInfo } from '@/lib/types';
import {
  RotateCcw,
  Receipt,
  Download,
  Volume2,
  VolumeX,
  Sparkles,
  Search,
  X,
  ChevronRight,
  User,
  Coffee,
  CheckCircle2,
  Printer,
} from 'lucide-react';
import { generateReceiptPdf, printReceipt } from '@/lib/receipt-pdf';

interface ProfileScreenProps {
  orders: Order[];
  currentTable: TableInfo;
  onSelectTableClick?: () => void;
  onOpenBaristaChat: () => void;
  onOpenWifiModal: () => void;
  onReorder?: (order: Order) => void;
}

interface HistoricalRecord {
  orderNumber: string;
  dateTime: string;
  orderType: string;
  location: string;
  status: 'completed' | 'cancelled';
  statusLabel: string;
  items: {
    name: string;
    specs: string;
    price: number;
    image?: string;
  }[];
  totalPrice: number;
  paymentLabel: string;
}

const HISTORICAL_ORDERS: HistoricalRecord[] = [
  {
    orderNumber: '#SK-8429',
    dateTime: 'Hari ini, 10:08 WIB',
    orderType: 'Dine-in',
    location: 'Meja 04 (Zen Garden)',
    status: 'completed',
    statusLabel: 'Selesai Disajikan',
    items: [
      {
        name: 'Iced Dirty Matcha',
        specs: '1x Manis 50% · Es Normal · Extra Shot · Cold Foam',
        price: 57000,
        image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Canelé Vanilla Bourbon',
        specs: '1x Kudapan Pagi · Hangatkan sebentar',
        price: 28000,
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80',
      },
    ],
    totalPrice: 93500,
    paymentLabel: 'QRIS Lunas',
  },
  {
    orderNumber: '#SK-8310',
    dateTime: '18 Feb 2026, 15:30 WIB',
    orderType: 'Takeaway',
    location: 'Bungkus Ramah Lingkungan',
    status: 'completed',
    statusLabel: 'Selesai',
    items: [
      {
        name: 'Kyoto Cold Brew',
        specs: '1x Single Origin Ethiopia · Ice Sphere',
        price: 42000,
        image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Earl Grey Scone',
        specs: '1x Floral Glaze Bergamot',
        price: 30000,
        image: 'https://images.unsplash.com/photo-1586040140378-b5634cb4c8fc?auto=format&fit=crop&w=300&q=80',
      },
    ],
    totalPrice: 72000,
    paymentLabel: 'QRIS Lunas',
  },
  {
    orderNumber: '#SK-7980',
    dateTime: '28 Jan 2026, 18:20 WIB',
    orderType: 'Takeaway',
    location: 'Konter Bar Depan',
    status: 'cancelled',
    statusLabel: 'Dibatalkan',
    items: [
      {
        name: 'Hot Flat White Oat Milk',
        specs: '1x Less Sugar · Ceramic Cup',
        price: 45000,
        image: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=300&q=80',
      },
    ],
    totalPrice: 45000,
    paymentLabel: 'Dana Dikembalikan',
  },
];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  orders,
  currentTable,
  onSelectTableClick,
  onOpenBaristaChat,
  onOpenWifiModal,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'completed' | 'cancelled'>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<HistoricalRecord | null>(null);

  const handleDownloadHistoricalPdf = (record: HistoricalRecord) => {
    generateReceiptPdf({
      orderNumber: record.orderNumber,
      customerName: 'Pelanggan Kopi Nyapa',
      tableOrLocation: record.location,
      orderType: record.orderType,
      dateStr: record.dateTime,
      items: record.items.map((it) => ({
        name: it.name,
        specs: it.specs,
        price: it.price,
      })),
      total: record.totalPrice,
      paymentMethod: record.paymentLabel,
      paymentStatus: 'Lunas',
    });
  };

  const handlePrintHistoricalReceipt = (record: HistoricalRecord) => {
    printReceipt({
      orderNumber: record.orderNumber,
      customerName: 'Pelanggan Kopi Nyapa',
      tableOrLocation: record.location,
      orderType: record.orderType,
      dateStr: record.dateTime,
      items: record.items.map((it) => ({
        name: it.name,
        specs: it.specs,
        price: it.price,
      })),
      total: record.totalPrice,
      paymentMethod: record.paymentLabel,
      paymentStatus: 'Lunas',
    });
  };

  // Combine live orders with historical records for rich history view
  const allRecords = HISTORICAL_ORDERS;

  const filteredRecords = allRecords.filter((rec) => {
    if (filterTab === 'completed' && rec.status !== 'completed') return false;
    if (filterTab === 'cancelled' && rec.status !== 'cancelled') return false;
    if (searchFilter.trim()) {
      return (
        rec.orderNumber.toLowerCase().includes(searchFilter.toLowerCase()) ||
        rec.items.some((i) => i.name.toLowerCase().includes(searchFilter.toLowerCase()))
      );
    }
    return true;
  });

  return (
    <div className="pt-24 md:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto min-h-screen text-[#2C1E14]">
      {/* 1. Header Title matching Screen 3 */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <h1 className="font-serif font-bold text-2xl text-[#2C1E14]">
              Riwayat Pesanan
            </h1>
            <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#EDE4D5] text-[#8C6222] border border-[#DFCBB5]">
              12 Arsip Terdata
            </span>
          </div>
        </div>
        <p className="text-xs text-[#7A6A5B] leading-relaxed">
          Jejak seduhan kopi dan pesanan favorit Anda yang tersimpan rapi.
        </p>
      </div>

      {/* 2. Filter Tabs matching Screen 3 (Semua, Selesai, Dibatalkan) */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setFilterTab('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
            filterTab === 'all'
              ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-xs'
              : 'bg-[#EDE4D5]/60 border border-[#DFCBB5] text-[#523A2A] hover:bg-[#EDE4D5]'
          }`}
        >
          Semua (12)
        </button>
        <button
          onClick={() => setFilterTab('completed')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
            filterTab === 'completed'
              ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-xs'
              : 'bg-[#EDE4D5]/60 border border-[#DFCBB5] text-[#523A2A] hover:bg-[#EDE4D5]'
          }`}
        >
          Selesai (10)
        </button>
        <button
          onClick={() => setFilterTab('cancelled')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
            filterTab === 'cancelled'
              ? 'bg-[#2C1E14] text-[#F7F1E8] shadow-xs'
              : 'bg-[#EDE4D5]/60 border border-[#DFCBB5] text-[#523A2A] hover:bg-[#EDE4D5]'
          }`}
        >
          Dibatalkan (2)
        </button>
      </div>

      {/* 3. Historical Order Cards matching Screen 3 */}
      <div className="space-y-4">
        {filteredRecords.map((record) => (
          <div
            key={record.orderNumber}
            className="p-4 rounded-3xl bg-[#FFFDF9] border border-[#E8DFD4] shadow-xs space-y-3"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2.5 border-b border-[#F2ECE1] text-xs">
              <div>
                <span className="font-mono font-bold text-[#2C1E14]">
                  {record.orderNumber}
                </span>
                <span className="text-[#8C7662]"> · {record.dateTime}</span>
                <p className="text-[10px] text-[#7A6A5B] mt-0.5">
                  {record.orderType} · {record.location}
                </p>
              </div>

              <span
                className={`text-[9px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                  record.status === 'completed'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {record.statusLabel}
              </span>
            </div>

            {/* Items with thumbnails */}
            <div className="space-y-2.5">
              {record.items.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#DECDB8] bg-[#EDE4D5]"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <p className="font-semibold text-[#2C1E14] truncate">
                        {item.name}
                      </p>
                      <span className="font-mono font-bold text-[#2C1E14] shrink-0 ml-2">
                        Rp {item.price.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#7A6A5B] mt-0.5 leading-snug">
                      {item.specs}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Total and Badges */}
            <div className="flex items-center justify-between pt-2 border-t border-[#F2ECE1] text-xs">
              <span className="text-[11px] text-[#8C7662]">
                {record.items.length} Pos Hidangan · {record.paymentLabel}
              </span>
              <div className="font-serif font-bold text-sm text-[#2C1E14]">
                Total Rp {record.totalPrice.toLocaleString('id-ID')}
              </div>
            </div>

            {/* Actions matching Screen 3 */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => alert(`Memulai seduhan ulang untuk pesanan ${record.orderNumber}`)}
                className="flex-1 py-2 rounded-xl bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#C79A4B]" />
                <span>Pesan Ulang</span>
              </button>

              {record.status === 'completed' ? (
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(record)}
                  className="flex-1 py-2 rounded-xl border border-[#DFCBB5] bg-[#EDE4D5]/60 hover:bg-[#EDE4D5] text-xs font-semibold text-[#2C1E14] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Receipt className="w-3.5 h-3.5 text-[#8C6222]" />
                  <span>Rincian Nota</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => alert('Seduh kembali telah dijadwalkan.')}
                  className="flex-1 py-2 rounded-xl border border-[#DFCBB5] bg-[#EDE4D5]/60 hover:bg-[#EDE4D5] text-xs font-semibold text-[#8C6222] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Seduh Kembali</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Digital Receipt Modal for Historical Records */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#23170F]/70 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-sm bg-[#FAF6F0] rounded-3xl p-6 shadow-2xl border border-[#DFCBB5] text-[#2C1E14]">
            <button
              onClick={() => setSelectedReceipt(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#EDE4D5] flex items-center justify-center text-[#7A6A5B] hover:text-[#2C1E14]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center pb-3 border-b border-dashed border-[#DFCBB5]">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-[#C79A4B]/60 mx-auto mb-1.5 bg-[#23170F]">
                <img src="/images/logo.png" alt="Logo" className="w-full h-full object-cover scale-110" />
              </div>
              <h3 className="font-serif font-bold text-base text-[#2C1E14]">
                KOPI NYAPA
              </h3>
              <p className="text-[10px] uppercase tracking-widest text-[#8C7662]">
                ARSIP PESANAN {selectedReceipt.orderNumber}
              </p>
            </div>

            <div className="py-3 border-b border-dashed border-[#DFCBB5] text-xs space-y-2">
              {selectedReceipt.items.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>1x {it.name}</span>
                  <span className="font-mono">Rp {it.price.toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>

            <div className="py-2.5 border-b border-dashed border-[#DFCBB5] flex justify-between font-bold text-sm">
              <span>TOTAL LUNAS:</span>
              <span className="font-serif text-[#C79A4B]">
                Rp {selectedReceipt.totalPrice.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => handleDownloadHistoricalPdf(selectedReceipt)}
                className="flex-1 py-2.5 rounded-xl bg-[#2C1E14] text-[#F7F1E8] hover:bg-[#3D2B1F] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#C79A4B]" />
                <span>Unduh PDF</span>
              </button>
              <button
                type="button"
                onClick={() => handlePrintHistoricalReceipt(selectedReceipt)}
                className="flex-1 py-2.5 rounded-xl border border-[#DFCBB5] bg-white hover:bg-[#EDE4D5] text-[#2C1E14] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#8C6222]" />
                <span>Cetak Struk</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="py-2.5 px-3 rounded-xl bg-[#EDE4D5] hover:bg-[#DFCBB5] text-[#2C1E14] text-xs font-semibold cursor-pointer"
              >
                Tutup Nota
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};