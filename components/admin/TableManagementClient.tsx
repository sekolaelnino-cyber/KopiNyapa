'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { updateTableStatus } from '@/lib/queries';
import {
  Armchair,
  Clock,
  QrCode,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  MoveHorizontal,
  Receipt,
  Printer,
  X,
  ExternalLink,
  ChevronRight,
  Check,
  Search,
} from 'lucide-react';

interface OrderLine {
  qty: number;
  name: string;
  specs: string;
  price: number;
}

interface TableData {
  id: string;
  name: string;
  code: string;
  floor: 'Lantai 1' | 'Lantai 2' | 'Slow Bar';
  areaName: string;
  capacity: number;
  status: 'occupied' | 'available' | 'reserved' | 'needs_cleaning';
  customerName?: string;
  guestCount?: number;
  sessionDuration?: string;
  isWarningDuration?: boolean;
  startTime?: string;
  qrId: string;
  orderInfo?: {
    orderNumber: string;
    itemCount: number;
    items: OrderLine[];
    subtotal: number;
    tax: number;
    total: number;
    paymentStatusText: string;
    isPaid?: boolean;
  };
  bookingTime?: string;
}

const INITIAL_TABLES: TableData[] = [
  // Lantai 1
  {
    id: 'mb-18',
    name: 'Meja Bawah 18',
    code: '18',
    floor: 'Lantai 1',
    areaName: 'Lantai 1 · Area Taman & Kolam Ikan',
    capacity: 4,
    status: 'occupied',
    customerName: 'Sdr. Dimas',
    guestCount: 2,
    sessionDuration: '45 Menit',
    startTime: '15:15 WIB',
    qrId: 'QR-MJ-18',
    orderInfo: {
      orderNumber: '#SK-8433',
      itemCount: 3,
      subtotal: 146000,
      tax: 14600,
      total: 160600,
      paymentStatusText: 'Status: Bayar di Kasir (Menunggu)',
      isPaid: false,
      items: [
        { qty: 2, name: 'Senyap Oat Latte', specs: 'Less ice · Oat milk oatly', price: 76000 },
        { qty: 1, name: 'Butter Croissant', specs: 'Warm served', price: 28000 },
        { qty: 1, name: 'Kyoto Cold Brew', specs: 'Single origin slow drip', price: 42000 },
      ],
    },
  },
  {
    id: 'mb-12',
    name: 'Meja Bawah 12',
    code: '12',
    floor: 'Lantai 1',
    areaName: 'Lantai 1 · Area Taman & Kolam Ikan',
    capacity: 2,
    status: 'occupied',
    customerName: 'Tamu Berpasangan',
    guestCount: 2,
    sessionDuration: '20 Menit',
    startTime: '15:40 WIB',
    qrId: 'QR-MJ-12',
    orderInfo: {
      orderNumber: '#SK-8437',
      itemCount: 2,
      subtotal: 68000,
      tax: 6800,
      total: 74800,
      paymentStatusText: 'QRIS Lunas',
      isPaid: true,
      items: [
        { qty: 2, name: 'Aren Latte Senyap', specs: 'Less ice 50%', price: 56000 },
        { qty: 1, name: 'Sea Salt Cookie', specs: 'Warm', price: 18000 },
      ],
    },
  },
  {
    id: 'mb-04',
    name: 'Meja Bawah 04',
    code: '04',
    floor: 'Lantai 1',
    areaName: 'Lantai 1 · Area Taman & Kolam Ikan',
    capacity: 4,
    status: 'available',
    qrId: 'QR-MJ-04',
  },
  {
    id: 'mb-09',
    name: 'Meja Bawah 09',
    code: '09',
    floor: 'Lantai 1',
    areaName: 'Lantai 1 · Area Taman & Kolam Ikan',
    capacity: 6,
    status: 'occupied',
    customerName: 'Komunitas Buku',
    guestCount: 5,
    sessionDuration: '55 Menit (>45m)',
    isWarningDuration: true,
    startTime: '15:05 WIB',
    qrId: 'QR-MJ-09',
    orderInfo: {
      orderNumber: '#SK-8435',
      itemCount: 4,
      subtotal: 180000,
      tax: 18000,
      total: 198000,
      paymentStatusText: 'Kasir Kas (Lunas)',
      isPaid: true,
      items: [
        { qty: 3, name: 'Manual Brew V60 Flores', specs: 'Hot single origin', price: 120000 },
        { qty: 1, name: 'Pistachio Croissant', specs: 'Crispy', price: 42000 },
      ],
    },
  },
  {
    id: 'mb-02',
    name: 'Meja Bawah 02',
    code: '02',
    floor: 'Lantai 1',
    areaName: 'Lantai 1 · Area Taman & Kolam Ikan',
    capacity: 2,
    status: 'reserved',
    customerName: 'Ibu Ratna',
    bookingTime: '16:30 WIB',
    qrId: 'QR-MJ-02',
  },
  {
    id: 'mb-07',
    name: 'Meja Bawah 07',
    code: '07',
    floor: 'Lantai 1',
    areaName: 'Lantai 1 · Area Taman & Kolam Ikan',
    capacity: 4,
    status: 'available',
    qrId: 'QR-MJ-07',
  },

  // Lantai 2
  {
    id: 'ma-21',
    name: 'Mezanin Atas 21',
    code: '21',
    floor: 'Lantai 2',
    areaName: 'Lantai 2 · Mezanin Paviliun',
    capacity: 4,
    status: 'occupied',
    customerName: 'Sdr. Bagus',
    guestCount: 3,
    sessionDuration: '30 Menit',
    startTime: '15:30 WIB',
    qrId: 'QR-MJ-21',
    orderInfo: {
      orderNumber: '#SK-8428',
      itemCount: 3,
      subtotal: 110000,
      tax: 11000,
      total: 121000,
      paymentStatusText: 'QRIS Lunas',
      isPaid: true,
      items: [
        { qty: 2, name: 'Cold Brew Senyap', specs: 'Bottle served', price: 90000 },
        { qty: 1, name: 'Almond Croissant', specs: 'Warm', price: 24000 },
      ],
    },
  },
  {
    id: 'ma-22',
    name: 'Mezanin Atas 22',
    code: '22',
    floor: 'Lantai 2',
    areaName: 'Lantai 2 · Mezanin Paviliun',
    capacity: 2,
    status: 'available',
    qrId: 'QR-MJ-22',
  },
  {
    id: 'ma-23',
    name: 'Mezanin Atas 23',
    code: '23',
    floor: 'Lantai 2',
    areaName: 'Lantai 2 · Mezanin Paviliun',
    capacity: 6,
    status: 'reserved',
    customerName: 'Bpk. Hendra (Dine-in)',
    bookingTime: '17:00 WIB',
    qrId: 'QR-MJ-23',
  },

  // Slow Bar
  {
    id: 'sb-01',
    name: 'Slow Bar 01',
    code: 'SB-1',
    floor: 'Slow Bar',
    areaName: 'Slow Bar Seduh Langsung',
    capacity: 2,
    status: 'occupied',
    customerName: 'Tamu Single Origin',
    guestCount: 1,
    sessionDuration: '15 Menit',
    startTime: '15:45 WIB',
    qrId: 'QR-SB-01',
    orderInfo: {
      orderNumber: '#SK-8440',
      itemCount: 1,
      subtotal: 45000,
      tax: 4500,
      total: 49500,
      paymentStatusText: 'Menunggu di Kasir',
      isPaid: false,
      items: [
        { qty: 1, name: 'Kyoto Drip 12-Hour', specs: 'Single shot glass', price: 45000 },
      ],
    },
  },
];

export function TableManagementClient() {
  const supabase = useMemo(() => createClient(), []);
  const [tables, setTables] = useState<TableData[]>(INITIAL_TABLES);
  const [selectedTableId, setSelectedTableId] = useState<string>('mb-18');
  const [floorFilter, setFloorFilter] = useState<'all' | 'Lantai 1' | 'Lantai 2' | 'Slow Bar'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const selectedTable = tables.find((t) => t.id === selectedTableId) || tables[0];

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Filtered tables by tab
  const filteredTables = tables.filter((t) => {
    if (floorFilter === 'all') return true;
    return t.floor === floorFilter;
  });

  // Split into sections
  const lantai1Tables = filteredTables.filter((t) => t.floor === 'Lantai 1');
  const lantai2Tables = filteredTables.filter((t) => t.floor === 'Lantai 2');
  const slowBarTables = filteredTables.filter((t) => t.floor === 'Slow Bar');

  // Stats
  const totalOccupied = tables.filter((t) => t.status === 'occupied').length;
  const totalAvailable = tables.filter((t) => t.status === 'available').length;
  const totalReserved = tables.filter((t) => t.status === 'reserved').length;
  const occupancyPercent = Math.round((totalOccupied / tables.length) * 100);

  const handleMarkClean = async (tableId: string) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === tableId) {
          return {
            ...t,
            status: 'available',
            customerName: undefined,
            sessionDuration: undefined,
            orderInfo: undefined,
          };
        }
        return t;
      })
    );
    triggerToast(`${selectedTable.name} ditandai kosong dan bersih.`);

    try {
      await updateTableStatus(supabase, tableId, 'available');
    } catch (err) {
      console.warn('Update table status Supabase error:', err);
    }
  };

  return (
    <div className="max-w-[1340px] mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#3D2B1F] text-[#F7F1E8] shadow-2xl border border-[#C79A4B]/50 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-[#C79A4B]" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER STATUS METRICS BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#DFCBB5]/80">
        <div>
          {/* Eyebrow */}
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#B3873B]">
              Pemetaan Area Meja &amp; Kasir
            </span>
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#302116]">
            Manajemen Meja &amp; Denah Kedai
          </h1>
          <p className="text-xs text-[#7A6A5B] mt-1">
            Pantau ketersediaan, status sesi seduhan, dan pemetaan area meja secara rapi &amp; teratur.
          </p>
        </div>

        {/* Right Action & Stats */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Occupancy pill */}
          <div className="px-3.5 py-1.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] shadow-sm">
            <span>14/18 Okupansi: Meja ({occupancyPercent}%)</span>
          </div>

          {/* Empty tables pill */}
          <div className="px-3.5 py-1.5 rounded-2xl bg-[#D8EEDD] border border-[#BCE1C5] text-xs font-semibold text-emerald-800 shadow-sm">
            <span>{totalAvailable} Meja Kosong</span>
          </div>

          {/* Reservations pill */}
          <div className="px-3.5 py-1.5 rounded-2xl bg-[#F3E7D5] border border-[#E3D1B8] text-xs font-semibold text-[#8C6222] shadow-sm">
            <span>{totalReserved} Reservasi</span>
          </div>

          {/* Refresh button */}
          <button
            onClick={() => triggerToast('Status seluruh meja telah diperbarui!')}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] hover:bg-[#E3D8C7] text-xs font-semibold text-[#3D2B1F] shadow-sm transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#7A6A5B]" />
            <span>Segarkan Status</span>
          </button>
        </div>
      </div>

      {/* FILTER TABS & STATUS LEGEND */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Floor Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#DFCBB5] pb-1">
          <button
            onClick={() => setFloorFilter('all')}
            className={`px-4 py-2 rounded-t-xl text-xs font-semibold transition-all border-b-2 ${
              floorFilter === 'all'
                ? 'border-[#3D2B1F] text-[#302116] bg-[#EDE4D5]/60'
                : 'border-transparent text-[#7A6A5B] hover:text-[#3D2B1F]'
            }`}
          >
            Semua Lantai ({tables.length})
          </button>
          <button
            onClick={() => setFloorFilter('Lantai 1')}
            className={`px-4 py-2 rounded-t-xl text-xs font-semibold transition-all border-b-2 ${
              floorFilter === 'Lantai 1'
                ? 'border-[#3D2B1F] text-[#302116] bg-[#EDE4D5]/60'
                : 'border-transparent text-[#7A6A5B] hover:text-[#3D2B1F]'
            }`}
          >
            Lantai 1 - Taman Luar (10)
          </button>
          <button
            onClick={() => setFloorFilter('Lantai 2')}
            className={`px-4 py-2 rounded-t-xl text-xs font-semibold transition-all border-b-2 ${
              floorFilter === 'Lantai 2'
                ? 'border-[#3D2B1F] text-[#302116] bg-[#EDE4D5]/60'
                : 'border-transparent text-[#7A6A5B] hover:text-[#3D2B1F]'
            }`}
          >
            Lantai 2 - Mezanin Paviliun (5)
          </button>
          <button
            onClick={() => setFloorFilter('Slow Bar')}
            className={`px-4 py-2 rounded-t-xl text-xs font-semibold transition-all border-b-2 ${
              floorFilter === 'Slow Bar'
                ? 'border-[#3D2B1F] text-[#302116] bg-[#EDE4D5]/60'
                : 'border-transparent text-[#7A6A5B] hover:text-[#3D2B1F]'
            }`}
          >
            Slow Bar Seduh (3)
          </button>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#5A4535]">
          <span className="font-bold text-[#8C7662]">STATUS MEJA:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            <span>Kosong / Tersedia</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#3D2B1F]"></span>
            <span>Terisi / Sedang Menikmati</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
            <span>Reservasi Meja</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full border border-amber-600"></span>
            <span>Perlu Dibersihkan</span>
          </div>
        </div>
      </div>

      {/* 2-COLUMN LAYOUT: TABLES GRID (LEFT) + SELECTED TABLE DETAIL PANEL (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: TABLE CARDS GRID (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* SECTION 1: LANTAI 1 (AREA TAMAN & KOLAM IKAN) */}
          {(floorFilter === 'all' || floorFilter === 'Lantai 1') && lantai1Tables.length > 0 && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
                  <h3 className="font-serif text-base font-bold text-[#302116]">
                    Lantai 1 · Area Taman &amp; Kolam Ikan
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-[#7A6A5B]">
                  6 Meja Terisi · 4 Meja Kosong
                </span>
              </div>

              {/* Grid of Tables */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {lantai1Tables.map((table) => {
                  const isSelected = table.id === selectedTableId;
                  return (
                    <div
                      key={table.id}
                      onClick={() => setSelectedTableId(table.id)}
                      className={`relative p-4 rounded-3xl transition-all cursor-pointer border flex flex-col justify-between min-h-[160px] ${
                        isSelected
                          ? 'bg-[#EDE2CE] border-[#C79A4B] shadow-md ring-2 ring-[#C79A4B]/60'
                          : 'bg-[#EFE5D6] border-[#DECDB8] hover:border-[#C79A4B]/40 hover:shadow-sm'
                      }`}
                    >
                      {/* Top Selected Badge */}
                      {isSelected && (
                        <span className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full bg-[#C79A4B] text-[#302116] text-[10px] font-bold shadow-sm">
                          DIPILIH
                        </span>
                      )}

                      {/* Header line: Pax capacity + Status tag */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7662]">
                            KAPASITAS {table.capacity} PAX
                          </span>

                          {table.status === 'occupied' && (
                            <span className="px-2 py-0.5 rounded-full bg-[#3D2B1F] text-[#F7F1E8] text-[10px] font-bold">
                              TERISI
                            </span>
                          )}
                          {table.status === 'available' && (
                            <span className="px-2 py-0.5 rounded-full bg-[#D8EEDD] border border-[#BCE1C5] text-emerald-800 text-[10px] font-bold">
                              SIAP DIPAKAI
                            </span>
                          )}
                          {table.status === 'reserved' && (
                            <span className="px-2 py-0.5 rounded-full bg-[#E5D4B8] border border-[#D5BE9E] text-[#8C6222] text-[10px] font-bold">
                              RESERVASI
                            </span>
                          )}
                        </div>

                        {/* Table Name */}
                        <h4 className="font-serif text-lg font-bold text-[#302116]">
                          {table.name}
                        </h4>

                        {/* Middle info */}
                        {table.status === 'occupied' && (
                          <div className="mt-2 space-y-1 text-xs">
                            <div className="flex justify-between text-[#7A6A5B]">
                              <span>Tamu:</span>
                              <span className="font-semibold text-[#302116] truncate max-w-[120px]">
                                {table.customerName}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-[#7A6A5B]">
                              <span>Waktu Sesi:</span>
                              <span
                                className={`font-bold ${
                                  table.isWarningDuration
                                    ? 'px-1.5 py-0.5 rounded bg-amber-100 text-amber-800'
                                    : 'text-[#302116]'
                                }`}
                              >
                                {table.sessionDuration}
                              </span>
                            </div>
                          </div>
                        )}

                        {table.status === 'available' && (
                          <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-800 font-medium">
                            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                            <span>Kosong &amp; Bersih</span>
                          </div>
                        )}

                        {table.status === 'reserved' && (
                          <div className="mt-2 space-y-1 text-xs text-[#7A6A5B]">
                            <div className="flex justify-between">
                              <span>Tamu:</span>
                              <span className="font-semibold text-[#302116]">
                                {table.customerName}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Waktu Booking:</span>
                              <span className="font-bold text-[#8C6222]">
                                {table.bookingTime}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Footer Order pill */}
                      {table.orderInfo && (
                        <div className="mt-3 pt-2 border-t border-[#DFCBB5]/70 flex items-center justify-between text-[11px]">
                          <span className="text-[#8C7662]">Pesanan:</span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold ${
                              table.orderInfo.isPaid
                                ? 'bg-cyan-100 text-cyan-900'
                                : 'bg-[#E5D7C2] text-[#3D2B1F]'
                            }`}
                          >
                            {table.orderInfo.orderNumber} · Rp{' '}
                            {table.orderInfo.total.toLocaleString('id-ID')}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 2: LANTAI 2 (MEZANIN PAVILIUN) */}
          {(floorFilter === 'all' || floorFilter === 'Lantai 2') && lantai2Tables.length > 0 && (
            <div className="space-y-3.5 pt-4 border-t border-[#DECDB8]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
                  <h3 className="font-serif text-base font-bold text-[#302116]">
                    Lantai 2 · Mezanin Paviliun
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-[#7A6A5B]">
                  3 Terisi · 1 Kosong · 1 Reservasi
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {lantai2Tables.map((table) => {
                  const isSelected = table.id === selectedTableId;
                  return (
                    <div
                      key={table.id}
                      onClick={() => setSelectedTableId(table.id)}
                      className={`relative p-4 rounded-3xl transition-all cursor-pointer border flex flex-col justify-between min-h-[160px] ${
                        isSelected
                          ? 'bg-[#EDE2CE] border-[#C79A4B] shadow-md ring-2 ring-[#C79A4B]/60'
                          : 'bg-[#EFE5D6] border-[#DECDB8] hover:border-[#C79A4B]/40 hover:shadow-sm'
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full bg-[#C79A4B] text-[#302116] text-[10px] font-bold shadow-sm">
                          DIPILIH
                        </span>
                      )}

                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7662]">
                            KAPASITAS {table.capacity} PAX
                          </span>
                          {table.status === 'occupied' && (
                            <span className="px-2 py-0.5 rounded-full bg-[#3D2B1F] text-[#F7F1E8] text-[10px] font-bold">
                              TERISI
                            </span>
                          )}
                          {table.status === 'available' && (
                            <span className="px-2 py-0.5 rounded-full bg-[#D8EEDD] border border-[#BCE1C5] text-emerald-800 text-[10px] font-bold">
                              SIAP DIPAKAI
                            </span>
                          )}
                          {table.status === 'reserved' && (
                            <span className="px-2 py-0.5 rounded-full bg-[#E5D4B8] border border-[#D5BE9E] text-[#8C6222] text-[10px] font-bold">
                              RESERVASI
                            </span>
                          )}
                        </div>

                        <h4 className="font-serif text-lg font-bold text-[#302116]">
                          {table.name}
                        </h4>

                        {table.status === 'occupied' && (
                          <div className="mt-2 space-y-1 text-xs">
                            <div className="flex justify-between text-[#7A6A5B]">
                              <span>Tamu:</span>
                              <span className="font-semibold text-[#302116]">
                                {table.customerName}
                              </span>
                            </div>
                            <div className="flex justify-between text-[#7A6A5B]">
                              <span>Waktu Sesi:</span>
                              <span className="font-bold text-[#302116]">
                                {table.sessionDuration}
                              </span>
                            </div>
                          </div>
                        )}

                        {table.status === 'available' && (
                          <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-800 font-medium">
                            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                            <span>Kosong &amp; Bersih</span>
                          </div>
                        )}

                        {table.status === 'reserved' && (
                          <div className="mt-2 space-y-1 text-xs text-[#7A6A5B]">
                            <div className="flex justify-between">
                              <span>Tamu:</span>
                              <span className="font-semibold text-[#302116] truncate max-w-[120px]">
                                {table.customerName}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Booking:</span>
                              <span className="font-bold text-[#8C6222]">
                                {table.bookingTime}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {table.orderInfo && (
                        <div className="mt-3 pt-2 border-t border-[#DFCBB5]/70 flex items-center justify-between text-[11px]">
                          <span className="text-[#8C7662]">Pesanan:</span>
                          <span className="px-2 py-0.5 rounded-full font-bold bg-cyan-100 text-cyan-900">
                            {table.orderInfo.orderNumber} · Rp{' '}
                            {table.orderInfo.total.toLocaleString('id-ID')}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 3: SLOW BAR SEDUH */}
          {(floorFilter === 'all' || floorFilter === 'Slow Bar') && slowBarTables.length > 0 && (
            <div className="space-y-3.5 pt-4 border-t border-[#DECDB8]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
                  <h3 className="font-serif text-base font-bold text-[#302116]">
                    Slow Bar Seduh Langsung
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-[#7A6A5B]">
                  1 Terisi · 2 Kosong
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {slowBarTables.map((table) => {
                  const isSelected = table.id === selectedTableId;
                  return (
                    <div
                      key={table.id}
                      onClick={() => setSelectedTableId(table.id)}
                      className={`relative p-4 rounded-3xl transition-all cursor-pointer border flex flex-col justify-between min-h-[160px] ${
                        isSelected
                          ? 'bg-[#EDE2CE] border-[#C79A4B] shadow-md ring-2 ring-[#C79A4B]/60'
                          : 'bg-[#EFE5D6] border-[#DECDB8] hover:border-[#C79A4B]/40 hover:shadow-sm'
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full bg-[#C79A4B] text-[#302116] text-[10px] font-bold shadow-sm">
                          DIPILIH
                        </span>
                      )}

                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7662]">
                            KAPASITAS {table.capacity} PAX
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#3D2B1F] text-[#F7F1E8] text-[10px] font-bold">
                            TERISI
                          </span>
                        </div>

                        <h4 className="font-serif text-lg font-bold text-[#302116]">
                          {table.name}
                        </h4>

                        <div className="mt-2 space-y-1 text-xs text-[#7A6A5B]">
                          <div className="flex justify-between">
                            <span>Tamu:</span>
                            <span className="font-semibold text-[#302116]">
                              {table.customerName}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Waktu Sesi:</span>
                            <span className="font-bold text-[#302116]">
                              {table.sessionDuration}
                            </span>
                          </div>
                        </div>
                      </div>

                      {table.orderInfo && (
                        <div className="mt-3 pt-2 border-t border-[#DFCBB5]/70 flex items-center justify-between text-[11px]">
                          <span className="text-[#8C7662]">Pesanan:</span>
                          <span className="px-2 py-0.5 rounded-full font-bold bg-[#E5D7C2] text-[#3D2B1F]">
                            {table.orderInfo.orderNumber} · Rp{' '}
                            {table.orderInfo.total.toLocaleString('id-ID')}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: SELECTED TABLE DETAIL PANEL (4 Cols) */}
        <div className="lg:col-span-4 bg-[#EFE5D6] rounded-3xl p-6 border border-[#DECDB8] shadow-sm space-y-5 sticky top-20">
          {/* Header of selected table */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  selectedTable.status === 'occupied'
                    ? 'bg-[#3D2B1F] text-[#F7F1E8]'
                    : selectedTable.status === 'reserved'
                    ? 'bg-[#C79A4B] text-[#302116]'
                    : 'bg-[#D8EEDD] text-emerald-800'
                }`}
              >
                {selectedTable.status === 'occupied'
                  ? 'TERISI - SESI AKTIF'
                  : selectedTable.status === 'reserved'
                  ? 'DIRESERVASI'
                  : 'MEJA KOSONG'}
              </span>

              <span className="text-xs font-semibold text-[#8C7662]">
                {selectedTable.floor} · Taman Kolam
              </span>
            </div>

            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#302116]">
              {selectedTable.name}
            </h2>
            <p className="text-xs text-[#7A6A5B] mt-1">
              Kapasitas {selectedTable.capacity} Orang
              {selectedTable.customerName && ` · Tamu: ${selectedTable.customerName}`}
              {selectedTable.guestCount && ` (${selectedTable.guestCount} Orang)`}
            </p>

            {/* Session Timer Pill */}
            {selectedTable.sessionDuration && (
              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs text-[#302116] font-semibold">
                <Clock className="w-3.5 h-3.5 text-[#C79A4B]" />
                <span>
                  Mulai: {selectedTable.startTime || '15:15 WIB'} · Durasi{' '}
                  {selectedTable.sessionDuration}
                </span>
              </div>
            )}
          </div>

          {/* QR Code Digital Menu Box */}
          <div className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#DECDB8] flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#EDE4D5] border border-[#DECDB8] flex items-center justify-center text-[#3D2B1F]">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C7662]">
                  Akses Menu Digital
                </p>
                <p className="font-mono text-xs font-bold text-[#302116]">
                  ID: {selectedTable.qrId}
                </p>
                <p className="text-[10px] text-[#7A6A5B]">
                  Tamu memesan langsung
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowQrModal(true)}
              title="Unduh QR Code"
              className="p-2 rounded-xl bg-[#EDE4D5] hover:bg-[#E2D4C1] text-[#3D2B1F] border border-[#DFCBB5] transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* Active Order Details (if any) */}
          {selectedTable.orderInfo ? (
            <div className="space-y-3 pt-2 border-t border-[#DFCBB5]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7662]">
                  Pesanan Aktif
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6F0] border border-[#DECDB8] text-xs font-bold text-[#3D2B1F]">
                  {selectedTable.orderInfo.orderNumber} · {selectedTable.orderInfo.itemCount} Item Seduhan
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-2 text-xs">
                {selectedTable.orderInfo.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-semibold text-[#302116]">
                        {item.qty}x {item.name}
                      </p>
                      <p className="text-[11px] text-[#7A6A5B]">{item.specs}</p>
                    </div>
                    <span className="font-medium text-[#302116] shrink-0">
                      Rp {item.price.toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Pricing breakdown */}
              <div className="pt-2.5 border-t border-[#DFCBB5] space-y-1 text-xs">
                <div className="flex justify-between text-[#7A6A5B]">
                  <span>Subtotal</span>
                  <span>Rp {selectedTable.orderInfo.subtotal.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-[#7A6A5B]">
                  <span>Pajak Restoran PB1 (10%)</span>
                  <span>Rp {selectedTable.orderInfo.tax.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between font-serif font-bold text-base text-[#302116] pt-1 border-t border-[#DFCBB5]">
                  <span>Total Tagihan</span>
                  <span>Rp {selectedTable.orderInfo.total.toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* Status Pill */}
              <div className="p-2.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-center text-xs font-semibold text-[#8C6222]">
                {selectedTable.orderInfo.paymentStatusText}
              </div>
            </div>
          ) : (
            /* If no active order */
            <div className="p-4 rounded-2xl bg-[#EDE4D5] text-center text-xs space-y-1">
              <Armchair className="w-8 h-8 text-[#C79A4B] mx-auto opacity-70 mb-1" />
              <p className="font-serif font-bold text-sm text-[#302116]">
                Tidak Ada Pesanan Berjalan
              </p>
              <p className="text-[11px] text-[#7A6A5B]">
                Meja ini siap disajikan hidangan atau diduduki tamu baru.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-2 border-t border-[#DFCBB5]">
            <button
              onClick={() => handleMarkClean(selectedTable.id)}
              className="w-full py-3 rounded-2xl bg-[#302116] hover:bg-[#453122] text-[#F7F1E8] font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4 text-[#C79A4B] stroke-[3]" />
              <span>Tandai Meja Kosong &amp; Bersih</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setShowMoveModal(true)}
                className="py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#DFCBB5] hover:bg-[#EAE0D0] text-[#302116] text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <MoveHorizontal className="w-3.5 h-3.5 text-[#7A6A5B]" />
                <span>Pindah Meja</span>
              </button>

              {/* Buka Kasir button -> Connects to /admin/kasir! */}
              <Link
                href="/admin/kasir"
                className="py-2.5 rounded-2xl bg-[#C79A4B] hover:bg-[#B3873B] text-[#302116] text-xs font-bold text-center transition-all shadow-sm flex items-center justify-center gap-1.5"
              >
                <Receipt className="w-3.5 h-3.5 text-[#302116]" />
                <span>Buka Kasir</span>
              </Link>
            </div>

            <div className="text-center pt-1">
              <button
                onClick={() => setShowQrModal(true)}
                className="text-xs text-[#8C7662] hover:text-[#302116] hover:underline"
              >
                Cetak Ulang QR Meja Ini
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================
          MODALS
         ==================================================== */}

      {/* MODAL: PINDAH MEJA */}
      {showMoveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-sm w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#DFCBB5] pb-3">
              <div className="flex items-center gap-2">
                <MoveHorizontal className="w-4 h-4 text-[#C79A4B]" />
                <h4 className="font-serif font-bold text-sm text-[#302116]">
                  Pindahkan Tamu Meja
                </h4>
              </div>
              <button
                onClick={() => setShowMoveModal(false)}
                className="p-1 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#7A6A5B]">
              Pindahkan pesanan tamu dari <span className="font-bold text-[#302116]">{selectedTable.name}</span> ke meja kosong:
            </p>

            <div className="space-y-2 text-xs">
              {tables
                .filter((t) => t.status === 'available')
                .map((emptyTable) => (
                  <button
                    key={emptyTable.id}
                    onClick={() => {
                      setShowMoveModal(false);
                      triggerToast(`Tamu berhasil dipindahkan ke ${emptyTable.name}!`);
                    }}
                    className="w-full p-3 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] hover:bg-[#E3D8C7] flex justify-between items-center text-left transition-colors"
                  >
                    <span className="font-semibold text-[#302116]">{emptyTable.name}</span>
                    <span className="text-[10px] text-emerald-800 font-bold">Pilih Meja Ini →</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CETAK QR MEJA */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-xs w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4 text-center">
            <div className="flex justify-end">
              <button
                onClick={() => setShowQrModal(false)}
                className="p-1 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#DECDB8] inline-block shadow-sm">
              <QrCode className="w-24 h-24 text-[#302116] mx-auto" />
            </div>

            <div>
              <h4 className="font-serif font-bold text-base text-[#302116]">
                QR Code {selectedTable.name}
              </h4>
              <p className="font-mono text-xs font-bold text-[#C79A4B] mt-0.5">
                {selectedTable.qrId}
              </p>
              <p className="text-[11px] text-[#7A6A5B] mt-1">
                Scan untuk langsung membuka menu dan memesan dari meja.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  setShowQrModal(false);
                  window.print();
                }}
                className="flex-1 py-2.5 rounded-2xl bg-[#3D2B1F] text-xs font-semibold text-[#F7F1E8] flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5 text-[#C79A4B]" />
                <span>Cetak QR</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
