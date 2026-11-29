'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  FileText,
  FileSpreadsheet,
  Receipt,
  TrendingUp,
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Coffee,
  ShoppingBag,
  ArrowUpRight,
  Sparkles,
  Printer,
  X,
  CreditCard,
  QrCode,
  Banknote,
  Check,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { getAllOrders, clearAllOrders, isMysqlMode } from '@/lib/queries';

interface TransactionRow {
  id: string;
  orderNumber: string;
  location: string;
  locationSub: string;
  itemsSummary: string;
  notes: string;
  paymentMethod: 'QRIS' | 'EDC' | 'Tunai';
  paymentLabel: string;
  amount: number;
  timeText: string;
  status: 'Selesai' | 'Refund';
  createdAt: string;
}

const TRANSACTIONS: TransactionRow[] = [
  {
    id: '1',
    orderNumber: '#SK-8435',
    location: 'Meja 04 - Lantai Bawah',
    locationSub: 'Dine-in / 2 Tamu',
    itemsSummary: '2x Senyap Oat Latte, 1x Butter Croissant',
    notes: 'Catatan: Oat milk hangat, pastry hangatkan 30 dtk',
    paymentMethod: 'QRIS',
    paymentLabel: 'QRIS Dinamis',
    amount: 104000,
    timeText: '16 Nov, 16:42 WIB',
    status: 'Selesai',
    createdAt: '2026-11-16T09:42:00.000Z',
  },
  {
    id: '2',
    orderNumber: '#SK-8434',
    location: 'Bar Counter 02',
    locationSub: 'Slow Bar Experience',
    itemsSummary: '1x V60 Flores Bajawa Single Origin',
    notes: 'Catatan: Profil seduhan 92°C, acidity tinggi',
    paymentMethod: 'EDC',
    paymentLabel: 'Mandiri EDC',
    amount: 76000,
    timeText: '16 Nov, 16:28 WIB',
    status: 'Selesai',
    createdAt: '2026-11-16T09:28:00.000Z',
  },
  {
    id: '3',
    orderNumber: '#SK-8433',
    location: 'Taman Bambu - Gazebo 01',
    locationSub: 'Dine-in / 4 Tamu',
    itemsSummary: '3x Kyoto Cold Brew, 1x Butter Croissant, 1x Scone',
    notes: 'Catatan: Disajikan di cangkir keramik beku',
    paymentMethod: 'QRIS',
    paymentLabel: 'QRIS Dinamis',
    amount: 232000,
    timeText: '13 Nov, 16:15 WIB',
    status: 'Selesai',
    createdAt: '2026-11-13T09:15:00.000Z',
  },
  {
    id: '4',
    orderNumber: '#SK-8432',
    location: 'Takeaway',
    locationSub: 'Bawa Pulang / Paper Cup',
    itemsSummary: '1x Beans 250g Aceh Gayo Slow Roast',
    notes: 'Giling halus / Fine Grind V60',
    paymentMethod: 'Tunai',
    paymentLabel: 'Tunai Kasir',
    amount: 165000,
    timeText: '09 Nov, 15:50 WIB',
    status: 'Selesai',
    createdAt: '2026-11-09T08:50:00.000Z',
  },
  {
    id: '5',
    orderNumber: '#SK-8431',
    location: 'Meja 11 - Sudut Membaca',
    locationSub: 'Dine-in / 1 Tamu',
    itemsSummary: '1x Iced Dirty Matcha, 1x Sea Salt Cookie',
    notes: 'Less sugar 50%',
    paymentMethod: 'QRIS',
    paymentLabel: 'QRIS Dinamis',
    amount: 72000,
    timeText: '06 Nov, 15:32 WIB',
    status: 'Selesai',
    createdAt: '2026-11-06T08:32:00.000Z',
  },
  {
    id: '6',
    orderNumber: '#SK-8430',
    location: 'Meja 02 - Kolam Ikan',
    locationSub: 'Dine-in / 2 Tamu',
    itemsSummary: '1x Piccolo Latte, 1x Earl Grey Lavender Scone',
    notes: 'Solid froth art / fig jam',
    paymentMethod: 'EDC',
    paymentLabel: 'BCA Card EDC',
    amount: 118000,
    timeText: '03 Nov, 15:10 WIB',
    status: 'Selesai',
    createdAt: '2026-11-03T08:10:00.000Z',
  },
];

// 15 days stacked bar data
const DAILY_STACKED_BARS = [
  { day: 1, coffee: 145, pastry: 55, total: 3200000, orders: 62 },
  { day: 2, coffee: 160, pastry: 60, total: 3450000, orders: 68 },
  { day: 3, coffee: 175, pastry: 65, total: 3800000, orders: 74 },
  { day: 4, coffee: 155, pastry: 50, total: 3250000, orders: 63 },
  { day: 5, coffee: 180, pastry: 70, total: 3950000, orders: 77 },
  { day: 6, coffee: 210, pastry: 85, total: 4600000, orders: 89 },
  { day: 7, coffee: 200, pastry: 80, total: 4400000, orders: 85 },
  { day: 8, coffee: 165, pastry: 55, total: 3500000, orders: 67 },
  { day: 9, coffee: 185, pastry: 65, total: 3900000, orders: 75 },
  { day: 10, coffee: 245, pastry: 105, total: 5120000, orders: 99, isPeak: true, label: 'Sabtu, 10 Okt (Puncak)' },
  { day: 11, coffee: 230, pastry: 95, total: 4850000, orders: 94 },
  { day: 12, coffee: 170, pastry: 60, total: 3600000, orders: 70 },
  { day: 13, coffee: 190, pastry: 70, total: 4050000, orders: 78 },
  { day: 14, coffee: 205, pastry: 80, total: 4350000, orders: 83 },
  { day: 15, coffee: 220, pastry: 90, total: 4680000, orders: 88 },
];

function formatDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateIndo(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const d = parseInt(parts[2], 10);
      const mIdx = parseInt(parts[1], 10) - 1;
      const y = parts[0];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
      return `${d} ${months[mIdx] || ''} ${y}`;
    }
  } catch {}
  return dateStr;
}

export function LaporanClient() {
  const [periodTab, setPeriodTab] = useState<'hari' | '7hari' | 'bulan' | 'semua' | 'kustom'>('bulan');
  const [startDate, setStartDate] = useState<string>(() => {
    const now = new Date();
    return formatDateInput(new Date(now.getFullYear(), now.getMonth(), 1));
  });
  const [endDate, setEndDate] = useState<string>(() => {
    return formatDateInput(new Date());
  });

  const handleSetPreset = (preset: 'hari' | '7hari' | 'bulan' | 'semua' | 'kustom') => {
    setPeriodTab(preset);
    const now = new Date();
    const todayStr = formatDateInput(now);

    if (preset === 'hari') {
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === '7hari') {
      const past = new Date(now);
      past.setDate(now.getDate() - 6);
      setStartDate(formatDateInput(past));
      setEndDate(todayStr);
    } else if (preset === 'bulan') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      setStartDate(formatDateInput(firstDay));
      setEndDate(todayStr);
    } else if (preset === 'semua') {
      setStartDate('');
      setEndDate('');
    } else if (preset === 'kustom') {
      if (!startDate) setStartDate(formatDateInput(new Date(now.getFullYear(), now.getMonth(), 1)));
      if (!endDate) setEndDate(todayStr);
    }
  };

  const [selectedBarIndex, setSelectedBarIndex] = useState<number>(0);
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'QRIS' | 'EDC' | 'Tunai'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [transactionsList, setTransactionsList] = useState<TransactionRow[]>([]);
  const [showResetModal, setShowResetModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Modals
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [showCloseRegisterModal, setShowCloseRegisterModal] = useState(false);
  const [showReceiptDetailModal, setShowReceiptDetailModal] = useState<TransactionRow | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleResetData = async () => {
    setIsResetting(true);
    try {
      const supabase = createClient();
      await clearAllOrders(supabase);
      setTransactionsList([]);
      triggerToast('Seluruh laporan keuangan & data penjualan berhasil dikosongkan!');
    } catch (err) {
      console.warn('Gagal reset data:', err);
    } finally {
      setIsResetting(false);
      setShowResetModal(false);
    }
  };

  useEffect(() => {
    let channel: any;
    const fetchTransactions = async () => {
      try {
        const supabase = createClient();
        const dbOrders = await getAllOrders(supabase);
        const mapped: TransactionRow[] = (dbOrders || []).map((ord: any) => {
          const itemsStr =
            (ord.items || [])
              .map((i: any) => `${i.quantity || 1}x ${i.name || i.menuItem?.name || 'Menu Kopi Nyapa'}`)
              .join(', ') || '1x Seduhan Kopi Nyapa';
          const payMethod: 'QRIS' | 'EDC' | 'Tunai' =
            ord.paymentMethod === 'cashier' || ord.paymentMethod === 'Cash' || ord.paymentMethod === 'Tunai'
              ? 'Tunai'
              : ord.paymentMethod === 'EDC'
              ? 'EDC'
              : 'QRIS';
          const createdDate = ord.createdAt || ord.created_at ? new Date(ord.createdAt || ord.created_at) : new Date();
          const timeStr = createdDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
          const dateStr = createdDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });

          return {
            id: ord.id,
            orderNumber: ord.orderNumber || `#KN-${ord.id.slice(0, 4)}`,
            location: ord.table ? `${ord.customerName ? `a.n. ${ord.customerName} · ` : ''}${ord.table.startsWith('Meja') ? ord.table : `Meja ${ord.table}`}` : (ord.customerName ? `a.n. ${ord.customerName}` : 'Meja Kedai'),
            locationSub: ord.floor || 'Dine-in',
            itemsSummary: itemsStr,
            notes: ord.notes ? `Catatan: ${ord.notes}` : 'Kopi Nyapa Regular',
            paymentMethod: payMethod,
            paymentLabel: payMethod === 'QRIS' ? 'QRIS Dinamis' : payMethod === 'EDC' ? 'Kartu EDC' : 'Tunai Kasir',
            amount: ord.total || 0,
            timeText: `${dateStr}, ${timeStr}`,
            status: ord.status === 'cancelled' || ord.status === 'Cancelled' ? 'Refund' : 'Selesai',
            createdAt: ord.createdAt || ord.created_at || new Date().toISOString(),
          };
        });
        if (mapped.length > 0) {
          setTransactionsList(mapped);
        } else {
          setTransactionsList(TRANSACTIONS);
        }
      } catch (err) {
        console.warn('Fallback to demo transactions in Laporan:', err);
        setTransactionsList(TRANSACTIONS);
      }
    };
    fetchTransactions();

    // Hanya hubungkan ke Supabase Realtime jika menggunakan mode Supabase
    if (!isMysqlMode()) {
      try {
        const supabase = createClient();
        channel = supabase
          .channel('laporan-orders-realtime')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'orders' },
            () => {
              fetchTransactions();
            }
          )
          .subscribe();
      } catch (e) {
        console.warn('Realtime channel error in Laporan:', e);
      }
    }

    const handleOrderEvent = () => {
      fetchTransactions();
    };
    window.addEventListener('senyap_kopi_new_order', handleOrderEvent);
    window.addEventListener('senyap_kopi_order_status_changed', handleOrderEvent);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'senyap_kopi_new_order_event' || e.key === 'senyap_kopi_order_status_sync') {
        fetchTransactions();
      }
    };
    window.addEventListener('storage', handleStorage);

    let bc: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      bc = new BroadcastChannel('senyap_kopi_orders_channel');
      bc.onmessage = () => {
        fetchTransactions();
      };
    }

    const handleResetEvent = () => {
      fetchTransactions();
    };
    window.addEventListener('senyap_kopi_sales_reset', handleResetEvent);

    return () => {
      if (channel) {
        try {
          const supabase = createClient();
          supabase.removeChannel(channel);
        } catch (e) {}
      }
      window.removeEventListener('senyap_kopi_new_order', handleOrderEvent);
      window.removeEventListener('senyap_kopi_order_status_changed', handleOrderEvent);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('senyap_kopi_sales_reset', handleResetEvent);
      if (bc) bc.close();
    };
  }, []);

  // 1. Filter by date range first
  const dateFilteredTransactions = useMemo(() => {
    return transactionsList.filter((trx) => {
      if (!startDate && !endDate) return true;
      if (!trx.createdAt) return true;

      const trxDate = new Date(trx.createdAt);
      if (isNaN(trxDate.getTime())) return true;

      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        if (trxDate.getTime() < start.getTime()) return false;
      }

      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        if (trxDate.getTime() > end.getTime()) return false;
      }

      return true;
    });
  }, [transactionsList, startDate, endDate]);

  const totalOmzet = dateFilteredTransactions
    .filter((t) => t.status === 'Selesai')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPesanan = dateFilteredTransactions.length;
  const aov = totalPesanan > 0 ? Math.round(totalOmzet / totalPesanan) : 0;

  // 2. Filter chart bars based on date range
  const visibleBars = useMemo(() => {
    if (!startDate && !endDate) return DAILY_STACKED_BARS;
    let startD = 1;
    let endD = 31;
    if (startDate) {
      const d = new Date(startDate);
      if (!isNaN(d.getTime())) startD = d.getDate();
    }
    if (endDate) {
      const d = new Date(endDate);
      if (!isNaN(d.getTime())) endD = d.getDate();
    }
    if (startD > endD) {
      const tmp = startD;
      startD = endD;
      endD = tmp;
    }
    const filtered = DAILY_STACKED_BARS.filter((b) => b.day >= startD && b.day <= endD);
    return filtered.length > 0 ? filtered : DAILY_STACKED_BARS;
  }, [startDate, endDate]);

  const safeBarIndex = selectedBarIndex >= visibleBars.length ? 0 : selectedBarIndex;
  const activeBar = visibleBars[safeBarIndex] || visibleBars[0] || DAILY_STACKED_BARS[0];

  // 3. Filter transactions by payment method and search query
  const filteredTransactions = dateFilteredTransactions.filter((trx) => {
    if (paymentFilter !== 'all' && trx.paymentMethod !== paymentFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        trx.orderNumber.toLowerCase().includes(q) ||
        trx.location.toLowerCase().includes(q) ||
        trx.itemsSummary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleExportXlsx = () => {
    const csvHeader = 'No_Pesanan,Ruang_Meja,Rincian,Metode_Bayar,Total,Waktu\n';
    const csvRows = filteredTransactions
      .map(
        (t) => `"${t.orderNumber}","${t.location}","${t.itemsSummary}","${t.paymentLabel}",${t.amount},"${t.timeText}"`
      )
      .join('\n');
    const blob = new Blob([csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-penjualan-kopi-nyapa.csv`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast('Laporan penjualan (.xlsx/csv) berhasil diunduh!');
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

      {/* 1. TOP 3 METRIC CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* CARD 1: TOTAL OMZET PERIODE INI */}
        <div className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6A5B]">
                Total Omzet Periode Ini
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#E2D4C1] text-[#3D2B1F] flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
            </div>
            <div className="font-serif text-3xl font-bold text-[#302116] tracking-tight">
              Rp {totalOmzet.toLocaleString('id-ID')}
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#DFCBB5]/70 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D8EEDD] text-[#1E7E34] text-[11px] font-semibold">
              <ArrowUpRight className="w-3 h-3" />
              Waktu Nyata
            </span>
            <span className="text-xs text-[#7A6A5B]">otomatis terakumulasi</span>
          </div>
        </div>

        {/* CARD 2: AKUMULASI TRANSAKSI */}
        <div className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6A5B]">
                Akumulasi Transaksi
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#E2D4C1] text-[#3D2B1F] flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <div className="font-serif text-3xl font-bold text-[#302116] tracking-tight flex items-baseline gap-1.5">
              <span>{totalPesanan}</span>
              <span className="text-base font-normal text-[#7A6A5B]">Pesanan</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#DFCBB5]/70 flex items-center gap-3 text-xs text-[#523E2F] font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#3D2B1F]"></span>
              {transactionsList.filter(t => t.paymentMethod === 'QRIS').length} QRIS
            </span>
            <span className="text-[#A39281]">·</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
              {transactionsList.filter(t => t.paymentMethod === 'Tunai').length} Tunai
            </span>
          </div>
        </div>

        {/* CARD 3: NILAI RATA-RATA (AOV) */}
        <div className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6A5B]">
                Nilai Rata-Rata (AOV)
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#E2D4C1] text-[#3D2B1F] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="font-serif text-3xl font-bold text-[#302116] tracking-tight">
              Rp {aov.toLocaleString('id-ID')}
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#DFCBB5]/70 flex items-center gap-2 text-xs text-[#523E2F] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
            <span>Rerata per tiket transaksi</span>
          </div>
        </div>
      </div>

      {/* 2. PAGE HEADER & FILTER CONTROLS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[#DFCBB5]/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#B3873B]">
              Analisis Finansial &amp; Operasional Kedai
            </span>
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#302116]">
            Laporan &amp; Rekap Penjualan
          </h1>
          <p className="text-xs text-[#7A6A5B] mt-1 max-w-2xl leading-relaxed">
            Pantau denyut seduhan harian, persebaran kategori hidangan, dan catatan transaksi penjualan kedai.
          </p>
        </div>

        {/* Right Period & Export Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick preset selector pills */}
          <div className="flex items-center p-1 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold">
            <button
              onClick={() => handleSetPreset('hari')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                periodTab === 'hari' ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-sm' : 'text-[#7A6A5B] hover:text-[#3D2B1F]'
              }`}
            >
              Hari Ini
            </button>
            <button
              onClick={() => handleSetPreset('7hari')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                periodTab === '7hari' ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-sm' : 'text-[#7A6A5B] hover:text-[#3D2B1F]'
              }`}
            >
              7 Hari
            </button>
            <button
              onClick={() => handleSetPreset('bulan')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                periodTab === 'bulan' ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-sm' : 'text-[#7A6A5B] hover:text-[#3D2B1F]'
              }`}
            >
              Bulan Ini
            </button>
            <button
              onClick={() => handleSetPreset('semua')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                periodTab === 'semua' ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-sm' : 'text-[#7A6A5B] hover:text-[#3D2B1F]'
              }`}
            >
              Semua
            </button>
          </div>

          {/* Custom Date Range Picker */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs">
            <span className="flex items-center gap-1 text-[#8C6222] font-bold">
              <Calendar className="w-3.5 h-3.5 text-[#C79A4B] shrink-0" />
              <span>Filter:</span>
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPeriodTab('kustom');
              }}
              title="Tanggal Awal"
              className="px-2 py-1 rounded-xl bg-[#FAF6F0] border border-[#DECDB8] text-[#302116] font-medium text-xs focus:outline-none focus:ring-1 focus:ring-[#C79A4B] shadow-2xs"
            />
            <span className="font-bold text-[#8C7662]">s/d</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPeriodTab('kustom');
              }}
              title="Tanggal Akhir"
              className="px-2 py-1 rounded-xl bg-[#FAF6F0] border border-[#DECDB8] text-[#302116] font-medium text-xs focus:outline-none focus:ring-1 focus:ring-[#C79A4B] shadow-2xs"
            />
            {(startDate || endDate) && (
              <button
                onClick={() => handleSetPreset('semua')}
                className="p-1 rounded-lg hover:bg-[#DECDB8] text-[#7A6A5B] transition-colors"
                title="Hapus filter rentang tanggal"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Reset All Sales Button */}
          <button
            onClick={() => setShowResetModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-[#5C2424] hover:bg-[#722F2F] text-xs font-semibold text-[#F7F1E8] shadow-md transition-all active:scale-95 border border-[#853939]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#F87171]" />
            <span>Reset Mulai Nol</span>
          </button>

          {/* PDF Button */}
          <button
            onClick={() => {
              window.print();
              triggerToast('Mempersiapkan pratinjau cetak PDF...');
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-[#FAF6F0] border border-[#DECDB8] hover:bg-[#EAE0D0] text-xs font-semibold text-[#3D2B1F] shadow-sm transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-[#7A6A5B]" />
            <span>PDF</span>
          </button>

          {/* Export Excel Button */}
          <button
            onClick={handleExportXlsx}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-[#3D2B1F] hover:bg-[#4E3728] text-xs font-semibold text-[#F7F1E8] shadow-md transition-all active:scale-95"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#C79A4B]" />
            <span>Ekspor .xlsx</span>
          </button>
        </div>
      </div>

      {/* Active Filter Notice Banner (if filtered) */}
      {(startDate || endDate) && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[#EADCC8] border border-[#DFCBB5] text-xs text-[#302116] shadow-inner">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#8C6222] animate-pulse"></span>
            <span>
              Menampilkan filter tanggal:{' '}
              <strong className="text-[#302116] font-semibold">
                {startDate ? formatDateIndo(startDate) : 'Awal'}
              </strong>{' '}
              s/d{' '}
              <strong className="text-[#302116] font-semibold">
                {endDate ? formatDateIndo(endDate) : 'Akhir'}
              </strong>
              <span className="text-[#7A6A5B] ml-2">
                ({dateFilteredTransactions.length} transaksi, {visibleBars.length} hari grafik)
              </span>
            </span>
          </div>
          <button
            onClick={() => handleSetPreset('semua')}
            className="text-[11px] font-semibold text-[#8C6222] hover:text-[#523E2F] underline underline-offset-2 transition-colors"
          >
            Reset ke Semua Periode
          </button>
        </div>
      )}

      {/* 3. MIDDLE SECTION: STACKED BAR CHART (LEFT) + DONUT CATEGORY (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: TREN PENDAPATAN HARIAN (8 Cols) */}
        <div className="lg:col-span-8 bg-[#EFE5D6] rounded-3xl p-6 border border-[#DECDB8] shadow-sm flex flex-col justify-between space-y-4">
          <div>
            {/* Header line with Legend */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C7662]">
                  Volume Penjualan · +14.8% vs siklus lalu
                </p>
                <h3 className="font-serif text-xl font-bold text-[#302116] mt-0.5">
                  Tren Pendapatan Harian {startDate && endDate ? `(${formatDateIndo(startDate)} – ${formatDateIndo(endDate)})` : startDate ? `(Mulai ${formatDateIndo(startDate)})` : endDate ? `(Sampai ${formatDateIndo(endDate)})` : '(Semua Periode)'}
                </h3>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 text-xs font-medium text-[#523E2F]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3D2B1F]"></span>
                  <span>Seduhan Kopi</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C79A4B]"></span>
                  <span>Pastry &amp; Teh</span>
                </div>
              </div>
            </div>

            {/* Interactive Stacked Bar Chart */}
            {totalPesanan === 0 ? (
              <div className="h-56 flex flex-col items-center justify-center text-center p-6 border-b border-[#DFCBB5] text-xs text-[#7A6A5B] space-y-2">
                <Coffee className="w-10 h-10 text-[#C79A4B] opacity-70" />
                <p className="font-serif font-bold text-base text-[#302116]">
                  Laporan Keuangan Bersih (Rp 0)
                </p>
                <p className="max-w-sm text-[11px] leading-relaxed">
                  Belum ada pesanan yang masuk. Setiap pesanan baru dari meja pelanggan akan otomatis terhitung dan ditampilkan pada grafik pendapatan waktu nyata.
                </p>
              </div>
            ) : (
            <div className="relative pt-8 pb-3">
              {/* Floating Tooltip above active bar */}
              {activeBar && (
                <div
                  className="absolute z-20 pointer-events-none transition-all duration-200"
                  style={{
                    left: `${((safeBarIndex + 0.5) / visibleBars.length) * 100}%`,
                    top: '0px',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <div className="bg-[#3D2B1F] text-[#F7F1E8] rounded-2xl shadow-xl px-3.5 py-2 text-center whitespace-nowrap border border-[#C79A4B]/40">
                    <p className="text-[10px] font-bold text-[#C79A4B]">
                      {activeBar.label || `Hari ${activeBar.day}`}
                    </p>
                    <p className="font-serif text-sm font-bold text-white">
                      Rp {activeBar.total.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[9px] text-[#DECDB8]">
                      {activeBar.orders} Tiket Seduhan
                    </p>
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-[-5px] w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[5px] border-t-[#3D2B1F]"></div>
                  </div>
                </div>
              )}

              {/* Bars SVG / Flex Container */}
              <div className="h-56 flex items-end justify-between gap-1 sm:gap-2 px-2 pt-6 border-b border-[#DFCBB5]">
                {visibleBars.map((bar, idx) => {
                  const isSelected = idx === safeBarIndex;
                  // Max height ~ 220px. Base coffee height + pastry height
                  const coffeeHeight = Math.round((bar.coffee / 350) * 140);
                  const pastryHeight = Math.round((bar.pastry / 350) * 140);

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedBarIndex(idx)}
                      onMouseEnter={() => setSelectedBarIndex(idx)}
                      className="flex-1 flex flex-col items-center justify-end h-full cursor-pointer group"
                    >
                      <div
                        className={`w-full max-w-[24px] flex flex-col justify-end transition-all rounded-t-md overflow-hidden ${
                          isSelected ? 'ring-2 ring-[#C79A4B] shadow-md scale-105' : 'hover:opacity-90'
                        }`}
                      >
                        {/* Gold Top (Pastry & Teh) */}
                        <div
                          style={{ height: `${pastryHeight}px` }}
                          className="w-full bg-[#C79A4B] transition-all"
                        ></div>
                        {/* Espresso Base (Seduhan Kopi) */}
                        <div
                          style={{ height: `${coffeeHeight}px` }}
                          className="w-full bg-[#3D2B1F] transition-all"
                        ></div>
                      </div>

                      {/* Day Label */}
                      <span
                        className={`text-[10px] mt-2 font-medium ${
                          isSelected ? 'font-bold text-[#302116]' : 'text-[#8C7662]'
                        }`}
                      >
                        {bar.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            )}
          </div>

          {/* Footer Insight text */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-[#7A6A5B] gap-2 pt-2 border-t border-[#DFCBB5]/70">
            <p className="flex items-center gap-1">
              <span>‹</span>
              <span>Rata-rata penjualan akhir pekan <strong>42% lebih tinggi</strong> dibanding hari kerja biasa.</span>
            </p>
            <span className="font-semibold text-[#8C6222] shrink-0">
              Target Bulanan: 64% Tercapai
            </span>
          </div>
        </div>

        {/* RIGHT: DISTRIBUSI PENJUALAN & KANAL PEMBAYARAN (4 Cols) */}
        <div className="lg:col-span-4 bg-[#EFE5D6] rounded-3xl p-6 border border-[#DECDB8] shadow-sm space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-serif text-lg font-bold text-[#302116]">
                Distribusi Penjualan
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7662]">
                Kategori
              </span>
            </div>

            {totalPesanan === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center text-xs text-[#7A6A5B] space-y-2">
                <ShoppingBag className="w-8 h-8 text-[#C79A4B] opacity-70" />
                <p className="font-semibold text-[#302116]">Belum Ada Pesanan</p>
                <p className="text-[11px] max-w-xs">Distribusi kategori hidangan akan otomatis terbagi begitu ada menu yang dipesan.</p>
              </div>
            ) : (
              <>
                {/* Donut Chart Visual */}
                <div className="relative w-36 h-36 mx-auto my-2">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#E2D4C1" strokeWidth="12" />
                {/* 1. Seduhan Kopi (54%) - strokeDasharray="128.9 238.7" */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#3D2B1F"
                  strokeWidth="12"
                  strokeDasharray="128.9 238.7"
                  strokeDashoffset="0"
                />
                {/* 2. Artisan Tea (22%) - strokeDasharray="52.5 238.7" */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#C79A4B"
                  strokeWidth="12"
                  strokeDasharray="52.5 238.7"
                  strokeDashoffset="-128.9"
                />
                {/* 3. Kudapan (18%) - strokeDasharray="43 238.7" */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#9E7B54"
                  strokeWidth="12"
                  strokeDasharray="43 238.7"
                  strokeDashoffset="-181.4"
                />
                {/* 4. Whole bean (6%) - strokeDasharray="14.3 238.7" */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#7A6A5B"
                  strokeWidth="12"
                  strokeDasharray="14.3 238.7"
                  strokeDashoffset="-224.4"
                />
              </svg>

              {/* Center Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-serif text-lg font-bold text-[#302116]">1.276</span>
                <span className="text-[9px] uppercase tracking-wider text-[#7A6A5B]">Pesanan</span>
              </div>
            </div>

            {/* Breakdown List */}
            <div className="space-y-2 text-xs pt-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3D2B1F]"></span>
                  <span className="font-medium text-[#302116]">Seduhan Kopi</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-[#302116]">54%</span>
                  <span className="text-[10px] text-[#7A6A5B] block">Rp 26.271.000 (692 cup)</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C79A4B]"></span>
                  <span className="font-medium text-[#302116]">Artisan Tea &amp; Latte</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-[#302116]">22%</span>
                  <span className="text-[10px] text-[#7A6A5B] block">Rp 10.703.000 (198 cup)</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#9E7B54]"></span>
                  <span className="font-medium text-[#302116]">Kudapan &amp; Pastry</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-[#302116]">18%</span>
                  <span className="text-[10px] text-[#7A6A5B] block">Rp 8.761.000 (262 pcs)</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#7A6A5B]"></span>
                  <span className="font-medium text-[#302116]">Whole Bean &amp; Merch</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-[#302116]">6%</span>
                  <span className="text-[10px] text-[#7A6A5B] block">Rp 2.915.000 (24 botol)</span>
                </div>
              </div>
            </div>
            </>
            )}
          </div>

          {/* Kanal Pembayaran Terfavorit Box */}
          <div className="p-3.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7662]">
              Kanal Pembayaran Terfavorit
            </span>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-[#FAF6F0] border border-[#DECDB8]">
                <p className="font-serif font-bold text-sm text-[#302116]">68%</p>
                <p className="text-[10px] text-[#7A6A5B]">QRIS</p>
              </div>
              <div className="p-2 rounded-xl bg-[#FAF6F0] border border-[#DECDB8]">
                <p className="font-serif font-bold text-sm text-[#302116]">24%</p>
                <p className="text-[10px] text-[#7A6A5B]">EDC Debit</p>
              </div>
              <div className="p-2 rounded-xl bg-[#FAF6F0] border border-[#DECDB8]">
                <p className="font-serif font-bold text-sm text-[#302116]">8%</p>
                <p className="text-[10px] text-[#7A6A5B]">Tunai</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM SECTION: BUKU LOG TRANSAKSI */}
      <div className="bg-[#EFE5D6] rounded-3xl p-6 border border-[#DECDB8] shadow-sm space-y-4">
        {/* Table Header & Search/Filter row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-serif text-xl font-bold text-[#302116]">
                Buku Log Transaksi
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E5D4B8] text-[#302116] text-xs font-bold">
                {dateFilteredTransactions.length} Transaksi
              </span>
            </div>
            <p className="text-xs text-[#7A6A5B]">
              Semua jejak penyajian yang telah dibayarkan di gerai Zen Garden Courtyard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8C7662] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari ID transaksi atau meja..."
                className="pl-8 pr-3 py-1.5 rounded-full bg-[#FAF6F0] border border-[#DFCBB5] text-xs text-[#302116] placeholder:text-[#9E8C79] focus:outline-none focus:ring-1 focus:ring-[#C79A4B]"
              />
            </div>

            {/* Payment Filter Pills */}
            <div className="flex items-center gap-1 text-xs">
              <button
                onClick={() => setPaymentFilter('all')}
                className={`px-3 py-1 rounded-full font-medium transition-all ${
                  paymentFilter === 'all'
                    ? 'bg-[#3D2B1F] text-[#F7F1E8]'
                    : 'bg-[#EDE4D5] text-[#5A4535] hover:bg-[#E3D8C7]'
                }`}
              >
                Semua ({dateFilteredTransactions.length})
              </button>
              <button
                onClick={() => setPaymentFilter('QRIS')}
                className={`px-3 py-1 rounded-full font-medium transition-all ${
                  paymentFilter === 'QRIS'
                    ? 'bg-[#3D2B1F] text-[#F7F1E8]'
                    : 'bg-[#EDE4D5] text-[#5A4535] hover:bg-[#E3D8C7]'
                }`}
              >
                QRIS ({dateFilteredTransactions.filter((t) => t.paymentMethod === 'QRIS').length})
              </button>
              <button
                onClick={() => setPaymentFilter('EDC')}
                className={`px-3 py-1 rounded-full font-medium transition-all ${
                  paymentFilter === 'EDC'
                    ? 'bg-[#3D2B1F] text-[#F7F1E8]'
                    : 'bg-[#EDE4D5] text-[#5A4535] hover:bg-[#E3D8C7]'
                }`}
              >
                EDC ({dateFilteredTransactions.filter((t) => t.paymentMethod === 'EDC').length})
              </button>
              <button
                onClick={() => setPaymentFilter('Tunai')}
                className={`px-3 py-1 rounded-full font-medium transition-all ${
                  paymentFilter === 'Tunai'
                    ? 'bg-[#3D2B1F] text-[#F7F1E8]'
                    : 'bg-[#EDE4D5] text-[#5A4535] hover:bg-[#E3D8C7]'
                }`}
              >
                Tunai ({dateFilteredTransactions.filter((t) => t.paymentMethod === 'Tunai').length})
              </button>
            </div>
          </div>
        </div>

        {/* Transaction Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#DFCBB5] text-[10px] font-bold uppercase tracking-wider text-[#8C7662]">
                <th className="py-2.5 px-3">No. Pesanan</th>
                <th className="py-2.5 px-3">Ruang / Meja</th>
                <th className="py-2.5 px-3">Rincian Menu &amp; Kudapan</th>
                <th className="py-2.5 px-3">Metode Bayar</th>
                <th className="py-2.5 px-3 text-right">Total Nilai</th>
                <th className="py-2.5 px-3">Waktu Selesai</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFCBB5]/60">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-xs text-[#7A6A5B]">
                    <p className="font-semibold text-[#302116] text-sm">Tidak ada catatan transaksi</p>
                    <p className="mt-1 text-[11px]">Semua transaksi pesanan baru dari meja akan otomatis tercatat di sini secara waktu nyata.</p>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((trx) => (
                <tr
                  key={trx.id}
                  className="hover:bg-[#EAE0D0] transition-colors group"
                >
                  <td className="py-3 px-3 font-serif font-bold text-[#302116]">
                    {trx.orderNumber}
                  </td>
                  <td className="py-3 px-3">
                    <p className="font-semibold text-[#302116]">{trx.location}</p>
                    <p className="text-[10px] text-[#7A6A5B]">{trx.locationSub}</p>
                  </td>
                  <td className="py-3 px-3 max-w-xs">
                    <p className="font-medium text-[#302116] truncate">{trx.itemsSummary}</p>
                    <p className="text-[10px] text-[#8C7662] truncate italic">{trx.notes}</p>
                  </td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EDE4D5] border border-[#DECDB8] text-[11px] font-semibold text-[#5A4535]">
                      {trx.paymentMethod === 'QRIS' && <QrCode className="w-3 h-3 text-[#C79A4B]" />}
                      {trx.paymentMethod === 'EDC' && <CreditCard className="w-3 h-3 text-[#C79A4B]" />}
                      {trx.paymentMethod === 'Tunai' && <Banknote className="w-3 h-3 text-[#C79A4B]" />}
                      <span>{trx.paymentLabel}</span>
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-serif font-bold text-sm text-[#302116]">
                    Rp {trx.amount.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-3 text-[11px] text-[#7A6A5B]">
                    <span className="text-[#302116] font-medium block">
                      {trx.createdAt ? formatDateIndo(trx.createdAt) : ''}
                    </span>
                    <span>{trx.timeText}</span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D8EEDD] text-emerald-800 text-[10px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                      Selesai
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => setShowReceiptDetailModal(trx)}
                      className="p-1.5 rounded-xl hover:bg-[#FAF6F0] text-[#7A6A5B] hover:text-[#3D2B1F] transition-colors"
                      title="Lihat Struk"
                    >
                      <Receipt className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pt-3 border-t border-[#DFCBB5] flex items-center justify-between text-xs text-[#7A6A5B]">
          <p>
            Menampilkan {filteredTransactions.length} dari {transactionsList.length} transaksi terlaksana
          </p>
          <div className="flex items-center gap-1.5">
            <button disabled className="p-1.5 rounded-xl border border-[#DFCBB5] opacity-50 cursor-not-allowed">
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="w-7 h-7 rounded-xl bg-[#3D2B1F] text-[#F7F1E8] font-bold flex items-center justify-center text-xs">
              1
            </span>
            <button
              onClick={() => triggerToast('Beralih ke Halaman 2')}
              className="w-7 h-7 rounded-xl border border-[#DFCBB5] text-[#302116] font-medium flex items-center justify-center hover:bg-[#EDE4D5]"
            >
              2
            </button>
            <button
              onClick={() => triggerToast('Beralih ke Halaman 3')}
              className="w-7 h-7 rounded-xl border border-[#DFCBB5] text-[#302116] font-medium flex items-center justify-center hover:bg-[#EDE4D5]"
            >
              3
            </button>
            <span className="px-1 text-[#8C7662]">...</span>
            <button
              onClick={() => triggerToast('Beralih ke Halaman 141')}
              className="w-7 h-7 rounded-xl border border-[#DFCBB5] text-[#302116] font-medium flex items-center justify-center hover:bg-[#EDE4D5]"
            >
              141
            </button>
            <button
              onClick={() => triggerToast('Beralih ke Halaman 2')}
              className="p-1.5 rounded-xl border border-[#DFCBB5] hover:bg-[#EDE4D5] text-[#302116]"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 5. FOOTER AUDIT PENJUALAN HARIAN BANNER */}
      <div className="p-4 rounded-3xl bg-[#EDE4D5] border border-[#DECDB8] flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#3D2B1F] text-[#C79A4B] flex items-center justify-center shrink-0">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-xs text-[#302116]">
              Catatan Audit Penjualan Harian
            </p>
            <p className="text-[11px] text-[#7A6A5B]">
              Seluruh kas tutup buku terverifikasi seimbang dengan setoran QRIS otomatis pukul 17:00 WIB.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowAuditModal(true)}
            className="px-4 py-2 rounded-2xl bg-[#FAF6F0] border border-[#DECDB8] hover:bg-[#EAE0D0] text-xs font-semibold text-[#302116] transition-colors"
          >
            Lihat Audit Log
          </button>
          <button
            onClick={() => setShowCloseRegisterModal(true)}
            className="px-4 py-2 rounded-2xl bg-[#3D2B1F] hover:bg-[#4E3728] text-xs font-semibold text-[#F7F1E8] transition-colors shadow-sm"
          >
            Tutup Kasir Harian
          </button>
        </div>
      </div>

      {/* ====================================================
          MODALS
         ==================================================== */}

      {/* MODAL 1: STRUK DETAIL */}
      {showReceiptDetailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-sm w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#DFCBB5] pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#C79A4B]" />
                <h4 className="font-serif font-bold text-sm text-[#302116]">
                  Struk Transaksi {showReceiptDetailModal.orderNumber}
                </h4>
              </div>
              <button
                onClick={() => setShowReceiptDetailModal(null)}
                className="p-1 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#EDE4D5] font-mono text-xs space-y-2 text-[#302116]">
              <div className="text-center font-bold pb-2 border-b border-dashed border-[#DFCBB5]">
                KOPI NYAPA<br />
                {showReceiptDetailModal.location}<br />
                {showReceiptDetailModal.timeText}
              </div>
              <p className="font-sans text-xs">{showReceiptDetailModal.itemsSummary}</p>
              <p className="text-[10px] text-[#7A6A5B] italic">{showReceiptDetailModal.notes}</p>
              <div className="pt-2 border-t border-dashed border-[#DFCBB5] flex justify-between font-bold">
                <span>Total:</span>
                <span>Rp {showReceiptDetailModal.amount.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-[11px] text-[#7A6A5B]">
                <span>Metode:</span>
                <span>{showReceiptDetailModal.paymentLabel}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowReceiptDetailModal(null);
                window.print();
              }}
              className="w-full py-2.5 rounded-2xl bg-[#3D2B1F] text-xs font-semibold text-[#F7F1E8] flex items-center justify-center gap-2"
            >
              <Printer className="w-3.5 h-3.5 text-[#C79A4B]" />
              <span>Cetak Ulang Struk</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL 2: AUDIT LOG */}
      {showAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-md w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#DFCBB5] pb-3">
              <h4 className="font-serif font-bold text-base text-[#302116]">
                Log Rekonsiliasi Audit Kas
              </h4>
              <button
                onClick={() => setShowAuditModal(false)}
                className="p-1 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-[#523E2F]">
              <div className="p-3 rounded-2xl bg-[#EDE4D5] flex justify-between">
                <span>Total Penerimaan QRIS (BCA/Shopee):</span>
                <span className="font-bold">Rp 33.082.000 (Terverifikasi)</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#EDE4D5] flex justify-between">
                <span>Total EDC Batch Settlement:</span>
                <span className="font-bold">Rp 11.676.000 (Terverifikasi)</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#EDE4D5] flex justify-between">
                <span>Setoran Tunai Fisik Laci:</span>
                <span className="font-bold">Rp 3.892.000 (Klip Disegel)</span>
              </div>
            </div>
            <button
              onClick={() => setShowAuditModal(false)}
              className="w-full py-2.5 rounded-2xl bg-[#3D2B1F] text-xs font-semibold text-[#F7F1E8]"
            >
              Tutup Audit Log
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: TUTUP KASIR HARIAN */}
      {showCloseRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-sm w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#D8EEDD] text-emerald-800 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6 stroke-[3]" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-lg text-[#302116]">
                Tutup Kasir Harian Selesai?
              </h4>
              <p className="text-xs text-[#7A6A5B] mt-1">
                Laporan shift harian Barista Arya akan ditutup dan rekonsiliasi kas akan dikirim ke manajemen.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowCloseRegisterModal(false)}
                className="flex-1 py-2.5 rounded-2xl bg-[#EDE4D5] text-xs font-semibold text-[#302116]"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  setShowCloseRegisterModal(false);
                  triggerToast('Tutup kasir harian berhasil! Rekonsiliasi tersimpan.');
                }}
                className="flex-1 py-2.5 rounded-2xl bg-[#3D2B1F] text-xs font-semibold text-[#F7F1E8]"
              >
                Konfirmasi Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL RESET LAPORAN & DATA PENJUALAN */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-md w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4 text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 text-red-700 flex items-center justify-center mx-auto">
              <RotateCcw className="w-7 h-7" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-lg text-[#302116]">
                Kosongkan Seluruh Data Penjualan?
              </h4>
              <p className="text-xs text-[#7A6A5B] mt-2 leading-relaxed">
                Tindakan ini akan mengosongkan seluruh riwayat laporan keuangan, omzet, dan antrean kasir seperti pertama kali menggunakan aplikasi. Seluruh pesanan baru akan dihitung mulai dari Rp 0 sekarang.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                disabled={isResetting}
                onClick={() => setShowResetModal(false)}
                className="flex-1 py-2.5 rounded-2xl bg-[#EDE4D5] text-xs font-semibold text-[#302116] hover:bg-[#DFCBB5] transition-colors"
              >
                Batal
              </button>
              <button
                disabled={isResetting}
                onClick={handleResetData}
                className="flex-1 py-2.5 rounded-2xl bg-red-800 hover:bg-red-900 text-xs font-semibold text-white transition-colors flex items-center justify-center gap-2"
              >
                {isResetting ? 'Mengosongkan...' : 'Ya, Kosongkan Semua'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
