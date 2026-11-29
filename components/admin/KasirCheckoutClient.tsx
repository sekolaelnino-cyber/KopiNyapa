'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { getAllOrders, updateOrderPayment, updateOrderStatus, isMysqlMode } from '@/lib/queries';
import {
  ArrowLeft,
  Clock,
  Coffee,
  Receipt,
  CreditCard,
  QrCode,
  Banknote,
  Printer,
  Users,
  Split,
  XCircle,
  CheckCircle2,
  Sparkles,
  Info,
  Check,
  X,
  ExternalLink,
} from 'lucide-react';

interface OrderItem {
  name: string;
  qty: number;
  price: number;
  totalPrice: number;
  specs: string;
  stationTag: string;
  notes?: string;
  image: string;
}

interface TicketData {
  id: string;
  orderNumber: string;
  tableName: string;
  floor: string;
  area: string;
  customerName: string;
  guestCount: number;
  timeAgo: string;
  timestamp: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
}

const TICKETS: TicketData[] = [
  {
    id: '1',
    orderNumber: '#SK-8433',
    tableName: 'Meja Bawah 18',
    floor: 'Lantai 1',
    area: 'Taman Kolam / Area Utama',
    customerName: 'Sdr. Dimas',
    guestCount: 2,
    timeAgo: '08:30 mnt lalu',
    timestamp: '10:18 WIB',
    subtotal: 146000,
    tax: 14600,
    total: 160600,
    items: [
      {
        name: 'Senyap Oat Latte',
        qty: 2,
        price: 38000,
        totalPrice: 76000,
        specs: 'Ice - Less Sugar(50%) - Single Origin Flores Manggarai Natural',
        stationTag: 'Barista Station 02',
        notes: 'Catatan: Cangkir Keramik Dingin',
        image:
          'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=160&q=80',
      },
      {
        name: 'Butter Croissant',
        qty: 1,
        price: 28000,
        totalPrice: 28000,
        specs: 'Hangatkan sebentar (Warm Press) - French Butter AOP Lescure',
        stationTag: 'Bakery Oven 01',
        image:
          'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=160&q=80',
      },
      {
        name: 'Kyoto Cold Brew',
        qty: 1,
        price: 42000,
        totalPrice: 42000,
        specs:
          'Clear Ice Sphere · 12-Hour Slow Glass Drip · Tasting Note: Dried Fig & Cacao',
        stationTag: 'Slow Bar Tower',
        image:
          'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=160&q=80',
      },
    ],
  },
  {
    id: '2',
    orderNumber: '#SK-8430',
    tableName: 'Meja 07',
    floor: 'Lantai 1',
    area: 'Bar Seduh Utama',
    customerName: 'Tamu: Meja Bebas',
    guestCount: 1,
    timeAgo: '07:18 mnt',
    timestamp: '10:11 WIB',
    subtotal: 76364,
    tax: 7636,
    total: 84000,
    items: [
      {
        name: 'Flat White Single Origin',
        qty: 1,
        price: 38000,
        totalPrice: 38000,
        specs: 'Hot · Normal Oat Milk · Flores Manggarai Full Wash',
        stationTag: 'Espresso Bar 01',
        image:
          'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=160&q=80',
      },
      {
        name: 'Pain au Chocolat',
        qty: 1,
        price: 46000,
        totalPrice: 46000,
        specs: 'Crispy Warm · Valrhona Dark 70%',
        stationTag: 'Bakery Oven 01',
        image:
          'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=160&q=80',
      },
    ],
  },
  {
    id: '3',
    orderNumber: '#SK-8435',
    tableName: 'Takeaway #06',
    floor: 'Lantai 1',
    area: 'Bungkus Ramah Lingkungan',
    customerName: 'Sdr. Rian',
    guestCount: 1,
    timeAgo: '03:40 mnt',
    timestamp: '10:25 WIB',
    subtotal: 38182,
    tax: 3818,
    total: 42000,
    items: [
      {
        name: 'Kyoto Cold Brew (Bottle)',
        qty: 1,
        price: 42000,
        totalPrice: 42000,
        specs: 'Takeaway Bottle 250ml · Eco Bag Daun Singkong',
        stationTag: 'Slow Bar Tower',
        image:
          'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=160&q=80',
      },
    ],
  },
];

function mapDbOrderToKasirTicket(ord: any): TicketData {
  const itemsMapped: OrderItem[] = (ord.items || []).map((ci: any) => {
    const qty = ci.quantity || 1;
    const name = ci.name || ci.menuItem?.name || 'Menu Kopi Nyapa';
    const price = ci.unitPrice || ci.price || 0;
    return {
      name,
      qty,
      price,
      totalPrice: price * qty,
      specs: ci.notes || ci.specialInstructions || 'Racikan Standar',
      stationTag: 'Barista Bar',
      notes: ci.notes,
      image: ci.menuItem?.image || 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=160&q=80',
    };
  });

  const createdDate = new Date(ord.createdAt || ord.created_at || Date.now());
  const diffMins = Math.max(0, Math.floor((Date.now() - createdDate.getTime()) / 60000));
  const timeAgo = `${String(diffMins).padStart(2, '0')}:15 mnt lalu`;
  const timestamp = `${createdDate.getHours().toString().padStart(2, '0')}:${createdDate.getMinutes().toString().padStart(2, '0')} WIB`;

  return {
    id: ord.id,
    orderNumber: (ord.orderNumber || ord.order_number || '#SK-8430').startsWith('#')
      ? (ord.orderNumber || ord.order_number)
      : `#${ord.orderNumber || ord.order_number}`,
    tableName: ord.table || ord.table_name || 'Meja 01',
    floor: ord.floor || 'Lantai 1',
    area: 'Area Utama',
    customerName: ord.customerName || ord.customer_name || 'Tamu Kedai',
    guestCount: 2,
    timeAgo,
    timestamp,
    items: itemsMapped.length > 0 ? itemsMapped : [{ name: 'Aren Latte', qty: 1, price: ord.total || 38000, totalPrice: ord.total || 38000, specs: 'Normal', stationTag: 'Barista', image: '' }],
    subtotal: ord.subtotal || Math.round((ord.total || 38000) / 1.1),
    tax: ord.tax || ((ord.total || 38000) - Math.round((ord.total || 38000) / 1.1)),
    total: ord.total || 38000,
  };
}

export function KasirCheckoutClient() {
  const supabase = useMemo(() => createClient(), []);
  const [tickets, setTickets] = useState<TicketData[]>([]);
  const [activeTicketId, setActiveTicketId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'edc' | 'qris'>('cash');
  const [cashGiven, setCashGiven] = useState<number>(200000);
  const [customCashInput, setCustomCashInput] = useState<string>('200000');
  const [lastPaidTicket, setLastPaidTicket] = useState<TicketData | null>(null);

  // Load from Supabase on mount & listen to Realtime
  useEffect(() => {
    async function loadDbOrders() {
      try {
        const dbOrders = await getAllOrders(supabase);
        // Show pending cashier payments and received/preparing orders
        const pending = (dbOrders || []).filter(
          (o) => o.paymentStatus === 'pending' || o.status === 'received' || o.status === 'preparing'
        );
        const mapped = pending.map(mapDbOrderToKasirTicket);
        setTickets(mapped);
        if (mapped.length > 0) {
          setActiveTicketId((prev) => (mapped.some((m) => m.id === prev) ? prev : mapped[0].id));
        } else {
          setActiveTicketId('');
        }
      } catch (err) {
        console.warn('Gagal memuat kasir dari Supabase:', err);
        setTickets([]);
      }
    }
    loadDbOrders();

    // 1. Supabase Realtime channel (hanya jika mode Supabase aktif)
    let channel: any;
    if (!isMysqlMode()) {
      try {
        channel = supabase
          .channel('kasir-orders-realtime')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, async () => {
            await loadDbOrders();
          })
          .subscribe();
      } catch {}
    }

    // 2. Local events
    const handleLocalUpdate = () => {
      loadDbOrders();
    };
    window.addEventListener('senyap_kopi_new_order', handleLocalUpdate);
    window.addEventListener('senyap_kopi_order_status_changed', handleLocalUpdate);

    // 3. Cross-tab storage & BroadcastChannel
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'senyap_kopi_new_order_event' || e.key === 'senyap_kopi_order_status_sync') {
        loadDbOrders();
      }
    };
    window.addEventListener('storage', handleStorage);

    let bc: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      bc = new BroadcastChannel('senyap_kopi_orders_channel');
      bc.onmessage = () => {
        loadDbOrders();
      };
    }

    const handleReset = () => {
      loadDbOrders();
    };
    window.addEventListener('senyap_kopi_sales_reset', handleReset);

    // Auto-polling ringan setiap 5 detik hanya saat tab aktif
    const pollInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      loadDbOrders();
    }, 5000);

    return () => {
      clearInterval(pollInterval);
      if (channel) {
        try { supabase.removeChannel(channel); } catch {}
      }
      window.removeEventListener('senyap_kopi_new_order', handleLocalUpdate);
      window.removeEventListener('senyap_kopi_order_status_changed', handleLocalUpdate);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('senyap_kopi_sales_reset', handleReset);
      if (bc) bc.close();
    };
  }, [supabase]);

  // Modals
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const activeTicket = tickets.find((t) => t.id === activeTicketId) || tickets[0] || null;
  const changeAmount = activeTicket ? Math.max(0, cashGiven - activeTicket.total) : 0;

  const handleCashChange = (val: string) => {
    setCustomCashInput(val);
    const num = parseInt(val.replace(/\D/g, ''), 10) || 0;
    setCashGiven(num);
  };

  const handleQuickCash = (amount: number) => {
    setCashGiven(amount);
    setCustomCashInput(String(amount));
  };

  const handleConfirmPayment = async () => {
    if (!activeTicket) return;
    setIsProcessing(true);
    setLastPaidTicket(activeTicket);
    try {
      await updateOrderPayment(
        supabase,
        activeTicket.id,
        'paid',
        paymentMethod === 'cash' ? 'cashier' : 'online',
        activeTicket.orderNumber
      );
      await updateOrderStatus(supabase, activeTicket.id, 'preparing', 'Barista Arya', activeTicket.orderNumber);
    } catch (err) {
      console.warn('Update order payment Supabase error:', err);
    }
    setTickets((prev) => prev.filter((t) => t.id !== activeTicket.id));
    setIsProcessing(false);
    setShowSuccessModal(true);
  };

  const handleAcceptToKitchen = async () => {
    if (!activeTicket) return;
    setIsProcessing(true);
    try {
      await updateOrderStatus(supabase, activeTicket.id, 'preparing', 'Barista Arya', activeTicket.orderNumber);
    } catch (err) {
      console.warn('Accept order error:', err);
    }
    // Advance ticket status locally
    setTickets((prev) =>
      prev.map((t) => (t.id === activeTicket.id ? { ...t, timeAgo: 'Diteruskan ke dapur' } : t))
    );
    setIsProcessing(false);
  };

  return (
    <div className="max-w-[1340px] mx-auto space-y-5 animate-in fade-in duration-300">
      {/* 1. TOP BREADCRUMB & STATUS BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-[#DFCBB5]/80">
        <div className="flex items-center gap-3 text-xs">
          <Link
            href="/admin"
            className="flex items-center gap-1.5 font-semibold text-[#3D2B1F] hover:text-[#C79A4B] transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Kembali ke Antrean Pesanan</span>
          </Link>
          <span className="text-[#A39281]">/</span>
          <span className="text-[#8C7662]">Pesanan</span>
          <span className="text-[#A39281]">/</span>
          <span className="font-semibold text-[#3D2B1F]">Konfirmasi Kasir</span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Average extraction time pill */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE3D4] border border-[#DFCBB5] text-[11px] font-semibold text-[#3D2B1F] shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B]"></span>
            <span>RERATA EKSTRAKSI: 06:45 mnt</span>
          </div>

          {/* Cashier status pill */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#D8EEDD] border border-[#BCE1C5] text-[11px] font-semibold text-emerald-800 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
            </span>
            <span>Kasir 01 · Buka</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN 2-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: ORDER DETAILS & PAYMENT CHECKOUT (8 Cols) */}
        <div className="lg:col-span-8 space-y-5">
          {!activeTicket ? (
            <div className="bg-[#EFE5D6] rounded-3xl p-12 border border-[#DECDB8] shadow-sm text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#3D2B1F] text-[#C79A4B] flex items-center justify-center mx-auto shadow-md">
                <Receipt className="w-8 h-8" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="font-serif text-2xl font-bold text-[#302116]">
                  Antrean Kasir Bersih
                </h3>
                <p className="text-xs text-[#7A6A5B] leading-relaxed">
                  Tidak ada pesanan tertahan yang menunggu konfirmasi pembayaran kasir saat ini. Setiap pesanan baru dari meja tamu akan otomatis berdering di sini secara real-time.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link
                  href="/admin/pesanan"
                  className="px-4 py-2.5 rounded-2xl bg-[#EDE4D5] hover:bg-[#E2D4C1] text-xs font-semibold text-[#302116] border border-[#DFCBB5] transition-all"
                >
                  Lihat Antrean Dapur &rarr;
                </Link>
                <Link
                  href="/admin"
                  className="px-4 py-2.5 rounded-2xl bg-[#3D2B1F] hover:bg-[#4E3728] text-xs font-semibold text-[#F7F1E8] shadow-sm transition-all"
                >
                  Kembali ke Dasbor
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* ORDER HEADER & TICKET INFO CARD */}
              <div className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm space-y-4">
                {/* Top tags & timestamp */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#3D2B1F] text-[#F7F1E8] font-bold text-[11px] tracking-wide">
                      Bayar di Kasir
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#E3D4C1] text-[#5A4535] font-semibold text-[11px]">
                      Menunggu Pembayaran
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#7A6A5B] font-medium text-xs">
                    <Clock className="w-3.5 h-3.5 text-[#C79A4B]" />
                    <span>
                      {activeTicket.timestamp} ({activeTicket.timeAgo})
                    </span>
                  </div>
                </div>

                {/* Ticket number & Table guest card */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#8C7662]">
                      Tiket Pesanan #
                    </p>
                    <h2 className="font-serif text-3xl font-bold tracking-tight text-[#302116] mt-0.5">
                      {activeTicket.orderNumber}
                    </h2>
                  </div>

                  {/* Table & Guest pill */}
                  <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#FAF6F0] border border-[#DECDB8] shadow-sm">
                    <div className="w-9 h-9 rounded-xl bg-[#3D2B1F] text-[#C79A4B] flex items-center justify-center shrink-0">
                      <Coffee className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-serif font-bold text-sm text-[#302116] leading-tight">
                        {activeTicket.tableName} · {activeTicket.floor}
                      </p>
                      <p className="text-[11px] text-[#7A6A5B] leading-tight mt-0.5">
                        {activeTicket.area} · Tamu: {activeTicket.customerName} ({activeTicket.guestCount} Orang)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

          {/* SECTION: RINCIAN SEDUHAN & SANTAPAN */}
          <div className="bg-[#EFE5D6] rounded-3xl p-6 border border-[#DECDB8] shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#DFCBB5]/80">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#C79A4B]" />
                <h3 className="font-serif text-base font-bold text-[#302116]">
                  Rincian Seduhan &amp; Santapan
                </h3>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C7662]">
                {activeTicket.items.length} Menu Terpilih
              </span>
            </div>

            {/* Item List */}
            <div className="space-y-3">
              {activeTicket.items.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#DECDB8] hover:border-[#C79A4B]/40 transition-colors shadow-sm"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover border border-[#DECDB8] shrink-0 mt-0.5"
                    />
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded-md bg-[#3D2B1F] text-[#F7F1E8] font-bold text-xs">
                          {item.qty}x
                        </span>
                        <h4 className="font-serif text-sm font-bold text-[#302116] truncate">
                          {item.name}
                        </h4>
                      </div>
                      <p className="text-xs text-[#7A6A5B] leading-relaxed">
                        {item.specs}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <span className="px-2 py-0.5 rounded-md bg-[#EDE4D5] text-[#5A4535] text-[10px] font-semibold">
                          {item.stationTag}
                        </span>
                        {item.notes && (
                          <span className="text-[10px] text-[#8C7662] italic">
                            {item.notes}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Price column */}
                  <div className="text-right shrink-0">
                    <p className="text-[11px] text-[#8C7662]">
                      @ Rp {item.price.toLocaleString('id-ID')}
                    </p>
                    <p className="font-serif font-bold text-sm text-[#302116] mt-0.5">
                      Rp {item.totalPrice.toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Subtotal Calculation Breakdown */}
            <div className="pt-3 border-t border-[#DFCBB5] space-y-2 text-xs">
              <div className="flex justify-between items-center text-[#5A4535]">
                <span>Subtotal Pesanan</span>
                <span className="font-medium text-[#302116]">
                  Rp {activeTicket.subtotal.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between items-center text-[#5A4535]">
                <span className="flex items-center gap-1">
                  <span>Pajak Restoran PB1 (10%)</span>
                  <Info className="w-3 h-3 text-[#8C7662]" />
                </span>
                <span className="font-medium text-[#302116]">
                  Rp {activeTicket.tax.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between items-center text-[#5A4535]">
                <span className="flex items-center gap-1.5">
                  <span>Biaya Layanan Kedai</span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#C79A4B]/20 text-[#8C6222]">
                    SERVICE
                  </span>
                </span>
                <span className="font-semibold text-emerald-800">
                  Gratis (Rp 0)
                </span>
              </div>
            </div>
          </div>

          {/* PAYMENT SUMMARY & CHECKOUT CARD */}
          <div className="bg-[#EFE5D6] rounded-3xl p-6 border border-[#DECDB8] shadow-sm space-y-5">
            {/* Big Total Tagihan */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DFCBB5]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A6A5B]">
                  Total Tagihan Kasir
                </p>
                <div className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#302116] mt-0.5">
                  Rp {activeTicket.total.toLocaleString('id-ID')}
                </div>
                <p className="text-[11px] text-[#8C7662] mt-0.5">
                  Netto Termasuk Pajak
                </p>
              </div>

              <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#D8EEDD] border border-[#BCE1C5] text-xs font-semibold text-emerald-800 self-start sm:self-auto shadow-sm">
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Tagihan Siap Dibayar</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A6A5B] mb-2.5">
                Pilih Cara Pembayaran
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Method 1: Tunai */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`p-3.5 rounded-2xl border text-left transition-all relative ${
                    paymentMethod === 'cash'
                      ? 'bg-[#3D2B1F] text-[#F7F1E8] border-[#3D2B1F] shadow-md'
                      : 'bg-[#FAF6F0] text-[#3D2B1F] border-[#DECDB8] hover:bg-[#F2E7D8]'
                  }`}
                >
                  <Banknote
                    className={`w-5 h-5 mb-2 ${
                      paymentMethod === 'cash' ? 'text-[#C79A4B]' : 'text-[#7A6A5B]'
                    }`}
                  />
                  <p className="font-semibold text-xs leading-tight">
                    Tunai (Cash)
                  </p>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      paymentMethod === 'cash' ? 'text-[#C79A4B]' : 'text-[#8C7662]'
                    }`}
                  >
                    Laci Otomatis
                  </p>
                </button>

                {/* Method 2: EDC */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('edc')}
                  className={`p-3.5 rounded-2xl border text-left transition-all relative ${
                    paymentMethod === 'edc'
                      ? 'bg-[#3D2B1F] text-[#F7F1E8] border-[#3D2B1F] shadow-md'
                      : 'bg-[#FAF6F0] text-[#3D2B1F] border-[#DECDB8] hover:bg-[#F2E7D8]'
                  }`}
                >
                  <CreditCard
                    className={`w-5 h-5 mb-2 ${
                      paymentMethod === 'edc' ? 'text-[#C79A4B]' : 'text-[#7A6A5B]'
                    }`}
                  />
                  <p className="font-semibold text-xs leading-tight">
                    EDC Debit/Kredit
                  </p>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      paymentMethod === 'edc' ? 'text-[#C79A4B]' : 'text-[#8C7662]'
                    }`}
                  >
                    BCA / Mandiri
                  </p>
                </button>

                {/* Method 3: QRIS */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('qris')}
                  className={`p-3.5 rounded-2xl border text-left transition-all relative ${
                    paymentMethod === 'qris'
                      ? 'bg-[#3D2B1F] text-[#F7F1E8] border-[#3D2B1F] shadow-md'
                      : 'bg-[#FAF6F0] text-[#3D2B1F] border-[#DECDB8] hover:bg-[#F2E7D8]'
                  }`}
                >
                  <QrCode
                    className={`w-5 h-5 mb-2 ${
                      paymentMethod === 'qris' ? 'text-[#C79A4B]' : 'text-[#7A6A5B]'
                    }`}
                  />
                  <p className="font-semibold text-xs leading-tight">
                    QRIS Dinamis
                  </p>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      paymentMethod === 'qris' ? 'text-[#C79A4B]' : 'text-[#8C7662]'
                    }`}
                  >
                    Tampilkan ke Tamu
                  </p>
                </button>
              </div>
            </div>

            {/* CASH CALCULATOR BOX (shown when cash is selected) */}
            {paymentMethod === 'cash' && (
              <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#DECDB8] space-y-4">
                {/* Quick Presets */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#7A6A5B] font-medium mr-1">
                    Pintasan Uang Diterima:
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuickCash(activeTicket.total)}
                    className="px-3 py-1 rounded-xl bg-[#EDE4D5] hover:bg-[#E2D4C1] text-xs font-semibold text-[#3D2B1F] border border-[#DFCBB5] transition-colors"
                  >
                    Uang Pas Rp {activeTicket.total.toLocaleString('id-ID')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickCash(170000)}
                    className="px-3 py-1 rounded-xl bg-[#EDE4D5] hover:bg-[#E2D4C1] text-xs font-semibold text-[#3D2B1F] border border-[#DFCBB5] transition-colors"
                  >
                    Rp 170.000
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickCash(200000)}
                    className="px-3 py-1 rounded-xl bg-[#EDE4D5] hover:bg-[#E2D4C1] text-xs font-semibold text-[#3D2B1F] border border-[#DFCBB5] transition-colors"
                  >
                    Rp 200.000
                  </button>
                </div>

                {/* Input & Change Amount side by side */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A6A5B] mb-1">
                      Nominal Tunai Diserahkan :
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-serif font-bold text-[#3D2B1F] text-sm">
                        Rp
                      </span>
                      <input
                        type="text"
                        value={customCashInput}
                        onChange={(e) => handleCashChange(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#EDE4D5] border border-[#DFCBB5] font-serif font-bold text-base text-[#302116] focus:outline-none focus:ring-2 focus:ring-[#C79A4B]"
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#EDE4D5] border border-[#DFCBB5]">
                    <p className="text-[11px] text-[#7A6A5B] font-medium">
                      Uang Kembalian (Change) :
                    </p>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="font-serif text-2xl font-bold text-[#302116]">
                        Rp {changeAmount.toLocaleString('id-ID')}
                      </span>
                      <span className="text-[10px] font-bold text-[#8C6222]">
                        Wajib diserahkan
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* EDC PROMPT (shown when EDC is selected) */}
            {paymentMethod === 'edc' && (
              <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#DECDB8] flex items-center justify-between">
                <div>
                  <p className="font-serif font-bold text-sm text-[#302116]">
                    Terminal EDC Siap Digunakan
                  </p>
                  <p className="text-xs text-[#7A6A5B] mt-0.5">
                    Silakan gesek atau tap kartu debit/kredit pelanggan pada mesin EDC BCA/Mandiri.
                  </p>
                </div>
                <CreditCard className="w-8 h-8 text-[#C79A4B] shrink-0" />
              </div>
            )}

            {/* QRIS PROMPT (shown when QRIS is selected) */}
            {paymentMethod === 'qris' && (
              <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#DECDB8] flex items-center justify-between gap-4">
                <div>
                  <p className="font-serif font-bold text-sm text-[#302116]">
                    QRIS Dinamis Aktif
                  </p>
                  <p className="text-xs text-[#7A6A5B] mt-0.5">
                    Tunjukkan layar tablet ke tamu atau scan kode QR langsung dengan aplikasi m-banking / e-wallet.
                  </p>
                </div>
                <div className="p-2 rounded-xl bg-white border border-[#DECDB8] shrink-0">
                  <QrCode className="w-10 h-10 text-[#3D2B1F]" />
                </div>
              </div>
            )}

            {/* QUICK ACCEPT TO KITCHEN BUTTON */}
            <button
              type="button"
              onClick={handleAcceptToKitchen}
              disabled={isProcessing}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#EDE4D5] to-[#DFCBB5] hover:from-[#E4D7C5] hover:to-[#D4BEA5] text-[#302116] font-bold text-xs sm:text-sm border border-[#C79A4B]/40 shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#8C6222]" />
              <span>Accept Pesanan &amp; Teruskan ke Antrean Dapur</span>
            </button>

            {/* BIG CONFIRM BUTTON */}
            <button
              type="button"
              onClick={handleConfirmPayment}
              disabled={isProcessing}
              className="w-full py-4 rounded-2xl bg-[#302116] hover:bg-[#453122] text-[#F7F1E8] font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all active:scale-[0.99] flex items-center justify-center gap-2 border border-[#443022]"
            >
              <Check className="w-5 h-5 text-[#C79A4B] stroke-[3]" />
              <span>
                {isProcessing
                  ? 'Memproses Pembayaran...'
                  : `Konfirmasi Pembayaran Diterima (Rp ${activeTicket.total.toLocaleString(
                      'id-ID'
                    )})`}
              </span>
              <Check className="w-5 h-5 text-[#C79A4B] stroke-[3]" />
            </button>

            {/* BOTTOM UTILITY ACTIONS */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setShowBillModal(true)}
                  className="flex items-center gap-1.5 text-[#3D2B1F] hover:text-[#C79A4B] transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 text-[#7A6A5B]" />
                  <span>Cetak Struk Sementara (Bill)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSplitModal(true)}
                  className="flex items-center gap-1.5 text-[#3D2B1F] hover:text-[#C79A4B] transition-colors"
                >
                  <Split className="w-3.5 h-3.5 text-[#7A6A5B]" />
                  <span>Bagi Tagihan (Split Bill)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="flex items-center gap-1.5 text-rose-700 hover:text-rose-900 transition-colors"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Batalkan / Ubah Pesanan</span>
                </button>
              </div>
            </div>
          </>
          )}
        </div>

        {/* RIGHT COLUMN: QUEUE TICKETS & MINDFUL NOTICE (4 Cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* QUEUE TICKETS CARD */}
          <div className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Receipt className="w-4 h-4 text-[#C79A4B]" />
                <h3 className="font-serif text-base font-bold text-[#302116]">
                  Antrean Kasir ({tickets.length})
                </h3>
                <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
              </div>
              <p className="text-xs text-[#7A6A5B] leading-relaxed">
                Pilih tiket pesanan tertahan untuk beralih transaksi kasir langsung.
              </p>
            </div>

            {/* List of Queue Tickets */}
            {tickets.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[#FAF6F0] border border-[#DECDB8] text-center space-y-2 text-xs text-[#7A6A5B]">
                <CheckCircle2 className="w-6 h-6 text-emerald-700 mx-auto" />
                <p className="font-semibold text-[#302116]">Tidak Ada Antrean Tertahan</p>
                <p className="text-[11px]">Semua pesanan telah diproses atau lunas.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tickets.map((ticket) => {
                  const isActive = ticket.id === activeTicketId;
                  return (
                    <div
                      key={ticket.id}
                      onClick={() => {
                        setActiveTicketId(ticket.id);
                        setCashGiven(200000);
                        setCustomCashInput('200000');
                      }}
                      className={`p-4 rounded-2xl transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-[#FAF6F0] border-[#3D2B1F] shadow-md ring-1 ring-[#3D2B1F]'
                          : 'bg-[#EDE4D5]/70 border-[#DECDB8] hover:bg-[#FAF6F0]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-serif font-bold text-sm text-[#302116]">
                            {ticket.orderNumber}
                          </span>
                          {isActive && (
                            <span className="text-[10px] font-bold text-[#7A6A5B]">
                              (Sedang Dibuka)
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {isActive ? (
                            <span className="px-2 py-0.5 rounded-full bg-[#C79A4B] text-[#302116] text-[10px] font-bold">
                              Aktif
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[10px] text-[#7A6A5B]">
                              <Clock className="w-3 h-3 text-[#C79A4B]" />
                              {ticket.timeAgo}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-xs text-[#7A6A5B] flex items-center justify-between">
                        <span className="truncate pr-2">
                          {ticket.tableName} - {ticket.customerName}
                        </span>
                        {isActive && (
                          <span className="text-[10px] shrink-0">{ticket.timeAgo}</span>
                        )}
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-[#DECDB8] flex items-center justify-between">
                        <span className="text-xs text-[#7A6A5B]">
                          {ticket.items.length} Item Seduhan
                        </span>
                        <span className="font-serif font-bold text-sm text-[#302116]">
                          Rp {ticket.total.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* PROTOKOL KETENANGAN KASIR */}
          <div className="bg-[#EFE5D6] rounded-3xl p-5 border border-[#DECDB8] shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-[#8C6222]">
              <Sparkles className="w-4 h-4 text-[#C79A4B]" />
              <h4 className="font-serif font-bold text-sm text-[#302116]">
                Protokol Ketenangan Kasir
              </h4>
            </div>
            <p className="text-xs text-[#7A6A5B] leading-relaxed">
              Ucapkan salam dengan suara teduh. Konfirmasi kembali preferensi gilingan dan suhu kopi sebelum menyerahkan struk pembayaran kayu/kertas.
            </p>
            <div className="pt-2 border-t border-[#DECDB8]">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5A4535]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                <span>Struk Ramah Lingkungan: Aktif (Washi Paper)</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          INTERACTIVE MODALS
         ========================================================= */}

      {/* MODAL 1: PAYMENT SUCCESS / RECEIPT */}
      {showSuccessModal && (lastPaidTicket || activeTicket) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-sm w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4 text-center">
            <div className="w-14 h-14 rounded-full bg-[#D8EEDD] text-emerald-800 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="font-serif text-xl font-bold text-[#302116]">
                Pembayaran Berhasil!
              </h3>
              <p className="text-xs text-[#7A6A5B] mt-1">
                Tiket {(lastPaidTicket || activeTicket)?.orderNumber} ({(lastPaidTicket || activeTicket)?.tableName}) telah lunas.
              </p>
            </div>

            {/* Receipt Summary Box */}
            <div className="p-4 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-left text-xs space-y-2">
              <div className="flex justify-between font-bold text-[#302116]">
                <span>Total Dibayar:</span>
                <span>Rp {(lastPaidTicket || activeTicket)?.total.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-[#7A6A5B]">
                <span>Metode:</span>
                <span className="capitalize">{paymentMethod}</span>
              </div>
              {paymentMethod === 'cash' && (
                <>
                  <div className="flex justify-between text-[#7A6A5B]">
                    <span>Tunai Diterima:</span>
                    <span>Rp {cashGiven.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between font-bold text-emerald-800 pt-1 border-t border-[#DFCBB5]">
                    <span>Kembalian Diserahkan:</span>
                    <span>Rp {changeAmount.toLocaleString('id-ID')}</span>
                  </div>
                </>
              )}
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="w-full py-2.5 rounded-2xl bg-[#3D2B1F] text-xs font-semibold text-[#F7F1E8] hover:bg-[#4E3728] transition-colors flex items-center justify-center gap-2"
              >
                <Printer className="w-3.5 h-3.5 text-[#C79A4B]" />
                <span>Cetak Struk Washi Paper</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSuccessModal(false)}
                className="w-full py-2.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#3D2B1F] hover:bg-[#E3D8C7] transition-colors block"
              >
                Tutup &amp; Lanjut Antrean
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CETAK STRUK SEMENTARA (BILL) */}
      {showBillModal && activeTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-sm w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#DFCBB5] pb-3">
              <div className="flex items-center gap-2">
                <Printer className="w-4 h-4 text-[#C79A4B]" />
                <h4 className="font-serif font-bold text-sm text-[#302116]">
                  Pratinjau Bill Sementara
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowBillModal(false)}
                className="p-1 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#EDE4D5] font-mono text-[11px] text-[#302116] space-y-2">
              <div className="text-center font-bold pb-2 border-b border-dashed border-[#DFCBB5]">
                KOPI NYAPA<br />
                Zen Garden Courtyard<br />
                {activeTicket.orderNumber} · {activeTicket.tableName}
              </div>
              {activeTicket.items.map((i, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{i.qty}x {i.name}</span>
                  <span>{i.totalPrice.toLocaleString('id-ID')}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-dashed border-[#DFCBB5] flex justify-between font-bold">
                <span>TOTAL:</span>
                <span>Rp {activeTicket.total.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBillModal(false)}
                className="flex-1 py-2 rounded-2xl bg-[#EDE4D5] text-xs font-semibold text-[#302116]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBillModal(false);
                  window.print();
                }}
                className="flex-1 py-2 rounded-2xl bg-[#3D2B1F] text-xs font-semibold text-[#F7F1E8]"
              >
                Cetak Bill
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: SPLIT BILL */}
      {showSplitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-sm w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#DFCBB5] pb-3">
              <div className="flex items-center gap-2">
                <Split className="w-4 h-4 text-[#C79A4B]" />
                <h4 className="font-serif font-bold text-sm text-[#302116]">
                  Bagi Tagihan (Split Bill)
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowSplitModal(false)}
                className="p-1 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#7A6A5B]">
              Bagi nominal total Rp {activeTicket.total.toLocaleString('id-ID')} secara rata:
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-2xl bg-[#EDE4D5] text-center">
                <p className="text-[#7A6A5B]">Bagi 2 Orang:</p>
                <p className="font-serif font-bold text-sm text-[#302116] mt-0.5">
                  Rp {(activeTicket.total / 2).toLocaleString('id-ID')}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#EDE4D5] text-center">
                <p className="text-[#7A6A5B]">Bagi 3 Orang:</p>
                <p className="font-serif font-bold text-sm text-[#302116] mt-0.5">
                  Rp {Math.round(activeTicket.total / 3).toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSplitModal(false)}
              className="w-full py-2 rounded-2xl bg-[#3D2B1F] text-xs font-semibold text-[#F7F1E8]"
            >
              Terapkan Split Bill
            </button>
          </div>
        </div>
      )}

      {/* MODAL 4: CANCEL / EDIT ORDER */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-sm w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4 text-center">
            <XCircle className="w-12 h-12 text-rose-600 mx-auto" />
            <h4 className="font-serif font-bold text-base text-[#302116]">
              Batalkan atau Ubah Tiket?
            </h4>
            <p className="text-xs text-[#7A6A5B]">
              Apakah Anda yakin ingin membatalkan atau mengubah pesanan {activeTicket.orderNumber}?
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="flex-1 py-2 rounded-2xl bg-[#EDE4D5] text-xs font-semibold text-[#302116]"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCancelModal(false);
                }}
                className="flex-1 py-2 rounded-2xl bg-rose-700 text-xs font-semibold text-white"
              >
                Konfirmasi Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
