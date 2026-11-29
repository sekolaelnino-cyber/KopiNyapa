'use client';

import { useState, useEffect } from 'react';
import {
  Calendar,
  Download,
  Receipt,
  TrendingUp,
  Clock,
  Coffee,
  Armchair,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Sparkles,
  PackageCheck,
  AlertCircle,
  X,
  Printer,
  Check,
} from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { getAllOrders, isMysqlMode } from '@/lib/queries';

interface AdminDashboardClientProps {
  initialPendapatan?: number;
  initialTotalPesanan?: number;
  initialMejaAktif?: number;
  initialTotalMeja?: number;
}

export function AdminDashboardClient({
  initialPendapatan = 0,
  initialTotalPesanan = 0,
  initialMejaAktif = 0,
  initialTotalMeja = 18,
}: AdminDashboardClientProps) {
  // Live Reactive Metrics
  const [pendapatan, setPendapatan] = useState(initialPendapatan);
  const [totalPesanan, setTotalPesanan] = useState(initialTotalPesanan);
  const [mejaAktif, setMejaAktif] = useState(initialMejaAktif);
  const [totalMeja, setTotalMeja] = useState(initialTotalMeja);
  const [pendingTickets, setPendingTickets] = useState<any[]>([]);

  // Tabs for Chart
  const [timeframe, setTimeframe] = useState<'minggu' | 'bulan'>('minggu');
  const [activeDataIndex, setActiveDataIndex] = useState<number>(6); // Default: Min (Sunday)

  // Interactive Modals & States
  const [showKasirModal, setShowKasirModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [serviceNoticeResolved, setServiceNoticeResolved] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live Time
  const [currentTime, setCurrentTime] = useState('14 Okt 2026 · 08:13 WIB');

  useEffect(() => {
    // Keep local formatted time or synchronize
    const now = new Date();
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];
    const day = now.getDate();
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    setCurrentTime(`${day} ${month} ${year} · ${hours}:${minutes} WIB`);

    let channel: any;
    const fetchDashboardData = async () => {
      try {
        const supabase = createClient();
        const orders = await getAllOrders(supabase);
        const validOrders = orders || [];

        // Orders marked completed or paid
        const completed = validOrders.filter(
          (o: any) => o.status === 'completed' || o.paymentStatus === 'paid'
        );
        const rev = completed.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
        setPendapatan(rev);
        setTotalPesanan(validOrders.length);

        // Active tables
        const active = validOrders.filter((o: any) =>
          ['received', 'preparing', 'ready', 'brewing', 'pending'].includes(o.status)
        );
        const uniqueTables = new Set(active.map((o: any) => o.table)).size;
        setMejaAktif(uniqueTables);

        // Pending cashier orders
        const pending = validOrders.filter(
          (o: any) => o.paymentStatus === 'pending' || o.status === 'pending' || o.status === 'received'
        );
        setPendingTickets(pending);
      } catch (err) {
        console.warn('Dashboard data fetch fallback:', err);
      }
    };

    fetchDashboardData();

    // Hanya aktifkan Supabase Realtime jika mode database Supabase aktif
    if (!isMysqlMode()) {
      try {
        const supabase = createClient();
        channel = supabase
          .channel('admin-dashboard-realtime')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
            fetchDashboardData();
          })
          .subscribe();
      } catch (e) {
        console.warn('Realtime channel error in AdminDashboard:', e);
      }
    }

    const handleOrderEvent = () => {
      fetchDashboardData();
    };
    window.addEventListener('senyap_kopi_new_order', handleOrderEvent);
    window.addEventListener('senyap_kopi_order_status_changed', handleOrderEvent);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'senyap_kopi_new_order_event' || e.key === 'senyap_kopi_order_status_sync') {
        fetchDashboardData();
      }
    };
    window.addEventListener('storage', handleStorage);

    let bc: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      bc = new BroadcastChannel('senyap_kopi_orders_channel');
      bc.onmessage = () => {
        fetchDashboardData();
      };
    }

    const handleResetEvent = () => {
      fetchDashboardData();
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

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Weekly Revenue Dataset
  const weeklyData = [
    { day: 'Sen', full: 'Senin, 08 Okt', revenue: 6200000, orders: 110, x: 50, y: 160 },
    { day: 'Sel', full: 'Selasa, 09 Okt', revenue: 6850000, orders: 118, x: 140, y: 145 },
    { day: 'Rab', full: 'Rabu, 10 Okt', revenue: 7100000, orders: 125, x: 230, y: 140 },
    { day: 'Kam', full: 'Kamis, 11 Okt', revenue: 7650000, orders: 134, x: 320, y: 125 },
    { day: 'Jum', full: 'Jumat, 12 Okt', revenue: 8120000, orders: 142, x: 410, y: 110 },
    { day: 'Sab', full: 'Sabtu, 13 Okt', revenue: 10450000, orders: 186, x: 500, y: 70 },
    { day: 'Min', full: 'Min, 14 Okt (Hari Ini)', revenue: 8450000, orders: 148, x: 590, y: 100 },
  ];

  // Monthly Revenue Dataset
  const monthlyData = [
    { day: 'W1', full: 'Pekan 1 (1-7 Okt)', revenue: 48200000, orders: 840, x: 50, y: 150 },
    { day: 'W2', full: 'Pekan 2 (8-14 Okt)', revenue: 54820000, orders: 963, x: 230, y: 110 },
    { day: 'W3', full: 'Pekan 3 (Estimasi)', revenue: 52000000, orders: 910, x: 410, y: 125 },
    { day: 'W4', full: 'Pekan 4 (Target)', revenue: 58000000, orders: 1020, x: 590, y: 80 },
  ];

  const currentChartData = timeframe === 'minggu' ? weeklyData : monthlyData;
  const activePoint = currentChartData[Math.min(activeDataIndex, currentChartData.length - 1)];

  // SVG Spline Paths
  const weeklySpline = "M 50,160 C 95,155 95,145 140,145 C 185,145 185,140 230,140 C 275,140 275,125 320,125 C 365,125 365,110 410,110 C 455,110 455,70 500,70 C 545,70 545,100 590,100";
  const weeklyArea = `${weeklySpline} L 590,200 L 50,200 Z`;

  const monthlySpline = "M 50,150 C 140,150 140,110 230,110 C 320,110 320,125 410,125 C 500,125 500,80 590,80";
  const monthlyArea = `${monthlySpline} L 590,200 L 50,200 Z`;

  // Top Selling Items
  const bestSellers = [
    {
      rank: 1,
      name: 'Senyap Oat Latte',
      sales: '54 cup terjual · Signature',
      totalRevenue: 'Rp 2.052.000',
      unitPrice: '@ Rp 38.000',
      image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=160&q=80',
    },
    {
      rank: 2,
      name: 'Butter Croissant',
      sales: '42 porsi terjual · Pastry',
      totalRevenue: 'Rp 1.176.000',
      unitPrice: '@ Rp 28.000',
      image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=160&q=80',
    },
    {
      rank: 3,
      name: 'Kyoto Cold Brew',
      sales: '38 botol terjual · Slow Drip',
      totalRevenue: 'Rp 1.596.000',
      unitPrice: '@ Rp 42.000',
      image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=160&q=80',
    },
    {
      rank: 4,
      name: 'Iced Dirty Matcha',
      sales: '29 cup terjual · Artisan Tea',
      totalRevenue: 'Rp 1.334.000',
      unitPrice: '@ Rp 46.000',
      image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=160&q=80',
    },
    {
      rank: 5,
      name: 'Piccolo Latte',
      sales: '21 cup terjual · Espresso',
      totalRevenue: 'Rp 588.000',
      unitPrice: '@ Rp 28.000',
      image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=160&q=80',
    },
  ];

  return (
    <div className="max-w-[1340px] mx-auto space-y-7 animate-in fade-in duration-300">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#3D2B1F] text-[#F7F1E8] shadow-2xl border border-[#C79A4B]/50 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-[#C79A4B]" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* TOP HERO HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          {/* Eyebrow */}
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#B3873B]">
              Ringkasan Operasional Kedai
            </span>
          </div>
          {/* Heading */}
          <h1 className="font-serif text-3xl lg:text-4xl font-semibold tracking-tight text-[#302116]">
            Harmoni &amp; Ritme Seduhan Hari Ini
          </h1>
          <p className="text-sm text-[#7A6A5B] mt-1.5 max-w-2xl leading-relaxed">
            Pantau ritme seduhan, perputaran meja, dan performa kedai hari ini dalam satu tatapan tenang.
          </p>
        </div>

        {/* Right Tools: Date pill & Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Date pill */}
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs text-[#3D2B1F] shadow-sm">
            <Calendar className="w-4 h-4 text-[#C79A4B]" />
            <span className="font-medium">Hari ini, {currentTime}</span>
          </div>

          {/* Download Daily Report */}
          <button
            onClick={() => setShowDownloadModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] hover:bg-[#E3D8C7] text-xs font-semibold text-[#3D2B1F] shadow-sm transition-all active:scale-95"
          >
            <Download className="w-4 h-4 text-[#7A6A5B]" />
            <span>Unduh Laporan Harian</span>
          </button>

          {/* Open Cashier Register */}
          <Link
            href="/admin/kasir"
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#3D2B1F] hover:bg-[#4E3728] text-xs font-semibold text-[#F7F1E8] shadow-md hover:shadow-lg transition-all active:scale-95 border border-[#523A2B]"
          >
            <Receipt className="w-4 h-4 text-[#C79A4B]" />
            <span>Buka Kasir Kas</span>
          </Link>
        </div>
      </div>

      {/* Alert Banner: Real-time Cashier Status */}
      {pendingTickets.length > 0 ? (
        <div className="p-3.5 rounded-2xl bg-[#EDE4D5] border border-[#DECDB8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-sm animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#3D2B1F] text-[#C79A4B] flex items-center justify-center shrink-0">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-[#302116]">
                {pendingTickets.length} Tiket Menunggu Konfirmasi Kasir &amp; Seduhan
              </p>
              <p className="text-[#7A6A5B] text-[11px]">
                {pendingTickets[0].orderNumber || `#KN-${pendingTickets[0].id?.slice(0, 4) || '001'}`} · Meja {pendingTickets[0].table || 'Kedai'} ({pendingTickets[0].customerName || 'Tamu'}) · Rp {(pendingTickets[0].total || 0).toLocaleString('id-ID')}
              </p>
            </div>
          </div>
          <Link
            href="/admin/kasir"
            className="px-4 py-2 rounded-xl bg-[#3D2B1F] text-[#F7F1E8] font-semibold text-xs hover:bg-[#4E3728] transition-colors self-start sm:self-auto shrink-0 flex items-center gap-1.5"
          >
            <span>Selesaikan di Kasir</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-[#EDE4D5]/70 border border-[#DECDB8] flex items-center justify-between text-xs text-[#7A6A5B]">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            <span>Semua antrean kasir bersih. Belum ada tiket menunggu pembayaran.</span>
          </div>
          <Link
            href="/admin/kasir"
            className="font-semibold text-[#3D2B1F] hover:text-[#C79A4B] transition-colors"
          >
            Buka Kasir →
          </Link>
        </div>
      )}

      {/* 4 KEY METRICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
        {/* CARD 1: PENDAPATAN HARI INI */}
        <div className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6A5B]">
                Pendapatan Hari Ini
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#E2D4C1] flex items-center justify-center text-[#3D2B1F]">
                <Receipt className="w-4 h-4" />
              </div>
            </div>

            <div className="font-serif text-2xl lg:text-[28px] font-semibold text-[#302116] tracking-tight">
              Rp {pendapatan.toLocaleString('id-ID')}
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D8EEDD] text-[#1E7E34] text-[11px] font-semibold">
                <ArrowUpRight className="w-3 h-3" />
                Waktu Nyata
              </span>
              <span className="text-xs text-[#7A6A5B]">terkoneksi langsung</span>
            </div>
          </div>

          {/* Footer Badge */}
          <div className="mt-4 pt-3 border-t border-[#DFCBB5]/70 flex items-center gap-2 text-xs text-[#523E2F] font-medium">
            <div className="w-4 h-4 rounded-full bg-[#C79A4B]/20 text-[#8C6422] flex items-center justify-center shrink-0">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </div>
            <span className="truncate">Sistem kasir &amp; pembukuan aktif</span>
          </div>
        </div>

        {/* CARD 2: TOTAL PESANAN */}
        <Link
          href="/admin/pesanan"
          className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm hover:shadow-md hover:border-[#C79A4B]/60 transition-all flex flex-col justify-between group cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6A5B] group-hover:text-[#3D2B1F] transition-colors">
                Total Pesanan
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#E2D4C1] group-hover:bg-[#3D2B1F] group-hover:text-[#C79A4B] flex items-center justify-center text-[#3D2B1F] transition-colors">
                <Coffee className="w-4 h-4" />
              </div>
            </div>

            <div className="font-serif text-2xl lg:text-[28px] font-semibold text-[#302116] tracking-tight flex items-baseline gap-1.5">
              <span>{totalPesanan}</span>
              <span className="text-base font-normal text-[#7A6A5B]">Pesanan</span>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D8EEDD] text-[#1E7E34] text-[11px] font-semibold">
                <ArrowUpRight className="w-3 h-3" />
                Waktu Nyata
              </span>
              <span className="text-xs text-[#7A6A5B]">otomatis terakumulasi</span>
            </div>
          </div>

          {/* Footer Detail */}
          <div className="mt-4 pt-3 border-t border-[#DFCBB5]/70 flex items-center justify-between text-xs text-[#523E2F] font-medium">
            <span>{totalPesanan} Pesanan Tercatat</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#8C7662] group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        {/* CARD 3: MEJA AKTIF */}
        <Link
          href="/admin/meja"
          className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm hover:shadow-md hover:border-[#C79A4B]/60 transition-all flex flex-col justify-between group cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6A5B] group-hover:text-[#3D2B1F] transition-colors">
                Meja Aktif
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#E2D4C1] group-hover:bg-[#3D2B1F] group-hover:text-[#C79A4B] flex items-center justify-center text-[#3D2B1F] transition-colors">
                <Armchair className="w-4 h-4" />
              </div>
            </div>

            <div className="font-serif text-2xl lg:text-[28px] font-semibold text-[#302116] tracking-tight flex items-baseline gap-1.5">
              <span>{mejaAktif}</span>
              <span className="text-base font-normal text-[#7A6A5B]">/ {totalMeja} Meja</span>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F3E3CD] text-[#8C6222] text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
                {totalMeja > 0 ? Math.round((mejaAktif / totalMeja) * 100) : 0}% Okupansi Saat Ini
              </span>
            </div>
          </div>

          {/* Footer Detail */}
          <div className="mt-4 pt-3 border-t border-[#DFCBB5]/70 flex items-center justify-between text-xs text-[#523E2F] font-medium">
            <div className="flex items-center gap-2">
              <Armchair className="w-3.5 h-3.5 text-[#C79A4B]" />
              <span>{Math.max(0, totalMeja - mejaAktif)} Meja tersedia di kedai</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-[#8C7662] group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        {/* CARD 4: RATA-RATA WAKTU SEDUH */}
        <div className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6A5B]">
                Rata-Rata Waktu Seduh
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#E2D4C1] flex items-center justify-center text-[#3D2B1F]">
                <Clock className="w-4 h-4" />
              </div>
            </div>

            <div className="font-serif text-2xl lg:text-[28px] font-semibold text-[#302116] tracking-tight flex items-baseline gap-1.5">
              <span>06:45</span>
              <span className="text-base font-normal text-[#7A6A5B]">Menit</span>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D8EEDD] text-[#1E7E34] text-[11px] font-semibold">
                <ArrowDownRight className="w-3 h-3" />
                -35 dtk
              </span>
              <span className="text-xs text-[#7A6A5B]">lebih efisien</span>
            </div>
          </div>

          {/* Footer Detail */}
          <div className="mt-4 pt-3 border-t border-[#DFCBB5]/70 flex items-center gap-2 text-xs text-[#523E2F] font-medium">
            <div className="w-4 h-4 rounded-full bg-[#C79A4B]/20 text-[#8C6422] flex items-center justify-center shrink-0">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </div>
            <span className="truncate">Standar ketenangan &lt; 08:00 mnt</span>
          </div>
        </div>
      </div>

      {/* MIDDLE SECTION: CHART + BEST SELLERS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT CARD: REVENUE TREND 7 DAYS (7 Cols) */}
        <div className="lg:col-span-7 bg-[#EFE5D6] rounded-3xl p-6 border border-[#DECDB8] shadow-sm flex flex-col justify-between">
          <div>
            {/* Header with Switch Tabs */}
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#302116]">
                  Tren Pendapatan 7 Hari Terakhir
                </h2>
                <p className="text-xs text-[#7A6A5B] mt-0.5">
                  Konsistensi penjualan seduhan dan kudapan
                </p>
              </div>

              {/* Capsule Toggle */}
              <div className="flex items-center p-1 rounded-full bg-[#DFD0BD] border border-[#D5C4B0] text-xs">
                <button
                  onClick={() => {
                    setTimeframe('minggu');
                    setActiveDataIndex(6);
                  }}
                  className={`px-3 py-1 rounded-full font-medium transition-all ${
                    timeframe === 'minggu'
                      ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-sm'
                      : 'text-[#695646] hover:text-[#3D2B1F]'
                  }`}
                >
                  Minggu Ini
                </button>
                <button
                  onClick={() => {
                    setTimeframe('bulan');
                    setActiveDataIndex(1);
                  }}
                  className={`px-3 py-1 rounded-full font-medium transition-all ${
                    timeframe === 'bulan'
                      ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-sm'
                      : 'text-[#695646] hover:text-[#3D2B1F]'
                  }`}
                >
                  Bulan Ini
                </button>
              </div>
            </div>

            {/* Big Revenue Stat */}
            <div className="flex items-baseline gap-3 my-3">
              <div className="font-serif text-3xl font-semibold text-[#302116]">
                {timeframe === 'minggu' ? 'Rp 54.820.000' : 'Rp 213.020.000'}
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D8EEDD] text-[#1E7E34] text-xs font-semibold">
                <ArrowUpRight className="w-3.5 h-3.5" />
                +11.8% vs pekan lalu
              </span>
            </div>

            {/* Interactive SVG Chart Container */}
            <div className="relative mt-5 pt-4 pb-2">
              {/* Tooltip Card for Active Point */}
              {activePoint && (
                <div
                  className="absolute z-20 pointer-events-none transition-all duration-200"
                  style={{
                    left: `${(activePoint.x / 640) * 100}%`,
                    top: `${activePoint.y - 65}px`,
                    transform: 'translateX(-50%)',
                  }}
                >
                  <div className="bg-[#FAF6F0] border border-[#DCCBB7] rounded-2xl shadow-xl px-3.5 py-2 text-center whitespace-nowrap">
                    <p className="text-[10px] font-semibold text-[#7A6A5B]">{activePoint.full}</p>
                    <p className="font-serif text-sm font-bold text-[#C79A4B]">
                      Rp {activePoint.revenue.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[9px] text-[#8C7662]">{activePoint.orders} seduhan terjual</p>
                    {/* Tooltip triangle indicator */}
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-[-6px] w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-[#FAF6F0]"></div>
                  </div>
                </div>
              )}

              {/* Chart SVG */}
              <div className="w-full overflow-hidden">
                <svg
                  viewBox="0 0 640 230"
                  className="w-full h-auto overflow-visible select-none"
                >
                  <defs>
                    <linearGradient id="warmAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C79A4B" stopOpacity="0.38" />
                      <stop offset="60%" stopColor="#C79A4B" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#C79A4B" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid lines */}
                  <line x1="40" y1="60" x2="600" y2="60" stroke="#DFCBB5" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="40" y1="110" x2="600" y2="110" stroke="#DFCBB5" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="40" y1="160" x2="600" y2="160" stroke="#DFCBB5" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="40" y1="200" x2="600" y2="200" stroke="#DECDB8" strokeWidth="1" />

                  {/* Gradient Area Fill */}
                  <path
                    d={timeframe === 'minggu' ? weeklyArea : monthlyArea}
                    fill="url(#warmAreaGrad)"
                    className="transition-all duration-500 ease-out"
                  />

                  {/* Smooth Curve Stroke */}
                  <path
                    d={timeframe === 'minggu' ? weeklySpline : monthlySpline}
                    fill="none"
                    stroke="#C79A4B"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="transition-all duration-500 ease-out"
                  />

                  {/* Data Points */}
                  {currentChartData.map((pt, idx) => {
                    const isSelected = idx === activeDataIndex;
                    return (
                      <g
                        key={idx}
                        className="cursor-pointer group"
                        onClick={() => setActiveDataIndex(idx)}
                        onMouseEnter={() => setActiveDataIndex(idx)}
                      >
                        {/* Invisible larger hit area for easy hover/touch */}
                        <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />

                        {/* Subtle glow ring when active */}
                        {isSelected && (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="9"
                            fill="#C79A4B"
                            fillOpacity="0.25"
                            className="animate-pulse"
                          />
                        )}

                        {/* Main Dot */}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelected ? "5" : "3.5"}
                          fill={isSelected ? "#FAF6F0" : "#FAF6F0"}
                          stroke={isSelected ? "#3D2B1F" : "#C79A4B"}
                          strokeWidth={isSelected ? "3" : "2"}
                          className="transition-all"
                        />

                        {/* Day Label below axis */}
                        <text
                          x={pt.x}
                          y="222"
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight={isSelected ? "bold" : "normal"}
                          fill={isSelected ? "#302116" : "#8C7662"}
                        >
                          {pt.day}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>

          {/* Category Breakdown Legend */}
          <div className="mt-4 pt-4 border-t border-[#DFCBB5] flex flex-wrap items-center justify-between text-xs gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3D2B1F]"></span>
              <span className="font-medium text-[#4A382A]">Seduhan Kopi (68%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C79A4B]"></span>
              <span className="font-medium text-[#4A382A]">Kudapan &amp; Pastry (22%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#9E7B54]"></span>
              <span className="font-medium text-[#4A382A]">Teh &amp; Artisan (10%)</span>
            </div>
          </div>
        </div>

        {/* RIGHT CARD: TOP SELLERS TODAY (5 Cols) */}
        <div className="lg:col-span-5 bg-[#EFE5D6] rounded-3xl p-6 border border-[#DECDB8] shadow-sm flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#302116]">
                  Menu Terlaris Hari Ini
                </h2>
                <p className="text-xs text-[#7A6A5B] mt-0.5">
                  5 seduhan &amp; kudapan paling diminati
                </p>
              </div>
              <Link
                href="/admin/menu"
                className="text-xs font-semibold text-[#C79A4B] hover:text-[#9A7330] flex items-center gap-1 hover:underline transition-colors shrink-0"
              >
                <span>Lihat Semua</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Ranked List */}
            <div className="space-y-3.5">
              {bestSellers.map((item) => (
                <div
                  key={item.rank}
                  className="flex items-center justify-between p-2 rounded-2xl hover:bg-[#EAE0D0] transition-colors"
                >
                  {/* Left: Rank + Image + Name/Sales */}
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    {/* Rank Circle */}
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        item.rank === 1
                          ? 'bg-[#3D2B1F] text-[#F7F1E8]'
                          : 'bg-[#E0D2BF] text-[#5A4637]'
                      }`}
                    >
                      {item.rank}
                    </div>

                    {/* Image Thumbnail */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-11 h-11 rounded-xl object-cover border border-[#DECDB8] shrink-0 shadow-sm"
                    />

                    {/* Title & Category/Count */}
                    <div className="truncate">
                      <p className="text-xs md:text-sm font-semibold text-[#302116] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#7A6A5B] truncate mt-0.5">
                        {item.sales}
                      </p>
                    </div>
                  </div>

                  {/* Right: Revenue + Unit price */}
                  <div className="text-right shrink-0">
                    <p className="text-xs md:text-sm font-semibold text-[#302116]">
                      {item.totalRevenue}
                    </p>
                    <p className="text-[10px] text-[#8C7662] mt-0.5">
                      {item.unitPrice}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Alert Banner: Coffee Beans Stock */}
          <div className="mt-5 p-3 rounded-2xl bg-[#EDE4D5] border border-[#DECDB8] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <PackageCheck className="w-4 h-4 text-[#C79A4B] shrink-0" />
              <span className="text-xs font-medium text-[#3D2B1F]">
                Biji Kopi House Blend: Sisa 3.4 kg
              </span>
            </div>
            <button
              onClick={() => setShowRestockModal(true)}
              className="text-xs font-bold text-[#C79A4B] hover:text-[#8E6422] hover:underline cursor-pointer transition-colors"
            >
              Restock
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: OPERATIONAL CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* CARD 1: STATUS BAR SEDUH */}
        <div className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Icon V60 / Coffee */}
            <div className="w-12 h-12 rounded-2xl bg-[#3D2B1F] text-[#C79A4B] flex items-center justify-center shrink-0 shadow-md">
              <Coffee className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <span className="text-sm font-semibold text-[#302116]">Status Bar Seduh</span>
                <span className="px-2 py-0.5 rounded-full bg-[#DFD0BD] text-[#3D2B1F] text-[10px] font-bold">
                  3 Dalam Antrean
                </span>
              </div>
              <p className="text-xs text-[#7A6A5B] leading-relaxed">
                Sedang diseduh oleh Barista Ari &amp; Kihan di Slow Bar.
              </p>
            </div>
          </div>

          {/* Action Link */}
          <Link
            href="/admin/kasir"
            className="text-xs font-semibold text-[#3D2B1F] hover:text-[#C79A4B] flex items-center gap-1 shrink-0 whitespace-nowrap transition-colors"
          >
            <span>Buka Kitchen Display</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* CARD 2: PERHATIAN LAYANAN TAMU */}
        <div className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Icon Hospitality / Table */}
            <div className="w-12 h-12 rounded-2xl bg-[#DECDB8] text-[#3D2B1F] flex items-center justify-center shrink-0">
              <Armchair className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-[#302116]">Perhatian Layanan Tamu</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
                <Link
                  href="/admin/meja"
                  className="text-xs font-bold text-[#8C6222] hover:underline cursor-pointer"
                >
                  Meja 04 →
                </Link>
              </div>
              <p className="text-xs text-[#7A6A5B] leading-relaxed">
                {serviceNoticeResolved
                  ? 'Layanan air infus hangat telah dicatat dan disajikan.'
                  : 'Telah menikmati 45 mnt (Kudapan disajikan, tawarkan air infus hangat).'}
              </p>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => {
              setServiceNoticeResolved(!serviceNoticeResolved);
              triggerToast(
                serviceNoticeResolved
                  ? 'Status Meja 04 direset.'
                  : 'Layanan Meja 04 ditandai selesai! Air infus hangat disajikan.'
              );
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all shrink-0 active:scale-95 ${
              serviceNoticeResolved
                ? 'bg-emerald-700 text-white border border-emerald-800'
                : 'bg-[#FAF6F0] text-[#3D2B1F] border border-[#DECDB8] hover:bg-[#3D2B1F] hover:text-[#F7F1E8]'
            }`}
          >
            {serviceNoticeResolved ? 'Selesai' : 'Tandai Selesai'}
          </button>
        </div>
      </div>

      {/* ====================================================
          MODALS & DIALOGS
         ==================================================== */}

      {/* MODAL 1: BUKA KASIR KAS */}
      {showKasirModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-md w-full p-6 border border-[#DECDB8] shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#EAE0D0] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#3D2B1F] text-[#C79A4B] flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#302116]">Laci Kasir &amp; Modal Kas</h3>
                  <p className="text-[10px] text-[#7A6A5B]">Shift Pagi · Barista Arya</p>
                </div>
              </div>
              <button
                onClick={() => setShowKasirModal(false)}
                className="p-1.5 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] flex justify-between items-center">
                <span className="text-[#7A6A5B]">Modal Kas Awal:</span>
                <span className="font-bold text-[#302116]">Rp 1.000.000</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] flex justify-between items-center">
                <span className="text-[#7A6A5B]">Tunai Masuk (Hari Ini):</span>
                <span className="font-bold text-[#302116]">Rp 2.450.000</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] flex justify-between items-center">
                <span className="text-[#7A6A5B]">Non-Tunai (QRIS/Card):</span>
                <span className="font-bold text-[#302116]">Rp 6.000.000</span>
              </div>
              <div className="p-4 rounded-2xl bg-[#3D2B1F] text-[#F7F1E8] flex justify-between items-center">
                <span className="text-[#C79A4B] font-medium">Total Fisik di Laci:</span>
                <span className="font-serif text-lg font-bold">Rp 3.450.000</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  setShowKasirModal(false);
                  triggerToast('Laci kasir fisik berhasil dibuka!');
                }}
                className="flex-1 py-2.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] hover:bg-[#E3D8C7] transition-colors"
              >
                Buka Laci Kas
              </button>
              <Link
                href="/kasir"
                className="flex-1 py-2.5 rounded-2xl bg-[#3D2B1F] text-center text-xs font-semibold text-[#F7F1E8] hover:bg-[#523A2A] transition-colors"
              >
                Buka Layar Kasir →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: UNDUH LAPORAN HARIAN */}
      {showDownloadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-md w-full p-6 border border-[#DECDB8] shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#EAE0D0] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#EDE4D5] text-[#3D2B1F] flex items-center justify-center">
                  <Download className="w-4 h-4 text-[#C79A4B]" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#302116]">Unduh Laporan Operasional</h3>
                  <p className="text-[10px] text-[#7A6A5B]">Periode: 14 Oktober 2026</p>
                </div>
              </div>
              <button
                onClick={() => setShowDownloadModal(false)}
                className="p-1.5 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5]">
                <p className="font-semibold text-[#302116]">Ringkasan Eksekutif Harian</p>
                <p className="text-[11px] text-[#7A6A5B] mt-1">
                  148 transaksi · Rp 8.450.000 omzet · 78% okupansi Zen Garden.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  // Generate CSV download
                  const csvContent =
                    "data:text/csv;charset=utf-8," +
                    "Tanggal,Pendapatan,Total_Pesanan,DineIn,Takeaway,Okupansi_Meja\n" +
                    "2026-10-14,8450000,148,112,36,78%";
                  const encodedUri = encodeURI(csvContent);
                  const link = document.createElement("a");
                  link.setAttribute("href", encodedUri);
                  link.setAttribute("download", "laporan-harian-senyap-kopi-14-okt-2026.csv");
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);

                  setShowDownloadModal(false);
                  triggerToast("File CSV laporan harian berhasil diunduh!");
                }}
                className="flex-1 py-2.5 rounded-2xl bg-[#3D2B1F] text-xs font-semibold text-[#F7F1E8] hover:bg-[#4E3728] transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh Format CSV</span>
              </button>
              <button
                onClick={() => {
                  setShowDownloadModal(false);
                  window.print();
                }}
                className="py-2.5 px-4 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#3D2B1F] hover:bg-[#E3D8C7] transition-colors flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Ringkasan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: RESTOCK BIJI KOPI */}
      {showRestockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-md w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAE0D0] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#EDE4D5] text-[#C79A4B] flex items-center justify-center">
                  <PackageCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#302116]">Restock Biji Kopi</h3>
                  <p className="text-[10px] text-[#7A6A5B]">House Blend 100% Arabica Senyap</p>
                </div>
              </div>
              <button
                onClick={() => setShowRestockModal(false)}
                className="p-1.5 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs space-y-2.5">
              <p className="text-[#7A6A5B]">
                Stok saat ini tersisa <span className="font-bold text-[#302116]">3.4 kg</span>. Apakah Anda ingin menambahkan suplai batch dari gudang roastery?
              </p>
              <div className="p-3 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5]">
                <div className="flex justify-between font-medium text-[#302116]">
                  <span>Pilihan Tambahan:</span>
                  <span className="font-bold text-[#C79A4B]">+ 10.0 kg (2 Bag)</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowRestockModal(false)}
                className="flex-1 py-2.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] hover:bg-[#E3D8C7]"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  setShowRestockModal(false);
                  triggerToast("Permintaan restock +10 kg House Blend telah dikirim ke Gudang Roastery!");
                }}
                className="flex-1 py-2.5 rounded-2xl bg-[#3D2B1F] text-xs font-semibold text-[#F7F1E8] hover:bg-[#4E3728]"
              >
                Konfirmasi Restock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
