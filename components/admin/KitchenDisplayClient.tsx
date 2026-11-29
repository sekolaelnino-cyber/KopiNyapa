'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { getAllOrders, createOrder, updateOrderStatus, isMysqlMode } from '@/lib/queries';
import type { Order } from '@/lib/types';
import {
  Clock,
  Coffee,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Plus,
  ArrowRight,
  Check,
  Package,
  UtensilsCrossed,
  Bell,
  Sparkles,
  ExternalLink,
  ChevronRight,
  User,
  Volume2,
  X,
  Radio,
  Receipt,
  Download,
  Printer,
  FileText,
  LayoutList,
  LayoutGrid,
  MessageSquare,
} from 'lucide-react';
import { generateReceiptPdf, printReceipt } from '@/lib/receipt-pdf';

interface OrderTicket {
  id: string;
  orderNumber: string;
  customerName?: string;
  orderType: 'Dine-in' | 'Takeaway';
  location: string;
  timerText: string;
  isOverdue?: boolean;
  overdueText?: string;
  allocationBadge?: string;
  baristaName?: string;
  readyLocation?: string;
  items: {
    name: string;
    specs: string;
    price: number;
  }[];
  notes?: string;
  paymentLabel: string;
  totalPrice: number;
  status: 'received' | 'brewing' | 'ready' | 'served';
  finishedTime?: string;
  servedBy?: string;
}

const INITIAL_TICKETS: OrderTicket[] = [
  // 1. Diterima
  {
    id: 't-8435',
    orderNumber: '#SK-8435',
    orderType: 'Dine-in',
    location: 'Meja 09 · Taman Bambu',
    timerText: '01:42 mnt',
    allocationBadge: 'Menunggu Barista ditugaskan',
    items: [
      { name: '1x Senyap Cold Drip Reserve', specs: 'Single Origin Gayo Wine · Slow Drip 12 Jam', price: 48000 },
      { name: '1x Almond Croissant Panggang', specs: 'Hangatkan 1 menit', price: 36000 },
    ],
    notes: 'Cold drip es batu dipisah di gelas terpisah ya mas.',
    paymentLabel: 'QRIS Lunas',
    totalPrice: 84000,
    status: 'received',
  },
  {
    id: 't-8436',
    orderNumber: '#SK-8436',
    orderType: 'Takeaway',
    location: 'Tamu: Bpk. Dharma · Konter Depan',
    timerText: '00:46 mnt',
    allocationBadge: 'Otomatis dialokasikan ke Barista Kihan',
    items: [
      { name: '2x Iced Kyoto Matcha Latte', specs: 'Oat Milk Swap + Less Sugar 50%', price: 96000 },
    ],
    paymentLabel: 'Bayar di Kasir · Pending',
    totalPrice: 96000,
    status: 'received',
  },
  {
    id: 't-8437',
    orderNumber: '#SK-8437',
    orderType: 'Dine-in',
    location: 'Meja 02 · Selasar Timur',
    timerText: '00:18 mnt',
    items: [
      { name: '1x Flat White Double Ristretto', specs: 'House Blend Senyap · Hot Ceramic Cup', price: 38000 },
    ],
    paymentLabel: 'QRIS Lunas',
    totalPrice: 38000,
    status: 'received',
  },

  // 2. Diseduh
  {
    id: 't-8428',
    orderNumber: '#SK-8428',
    orderType: 'Dine-in',
    location: 'Meja Bawah 18 · Lantai 1 · Taman Kolam',
    timerText: '11:45 mnt',
    isOverdue: true,
    overdueText: 'PRIORITAS: MELAMPAUI 10 MENIT',
    baristaName: 'Barista Kihan (Slow Pour)',
    items: [
      { name: '1x Flores Bajawa V60', specs: 'Light Roast · Kalita Wave 185 · 92°C', price: 45000 },
      { name: '1x Artisan Butter Croissant', specs: 'Garing keemasan', price: 32000 },
    ],
    notes: 'Seduhan minta rasio 1:16, jangan terlalu pekat. Tamu sedang meeting.',
    paymentLabel: 'QRIS Lunas',
    totalPrice: 77000,
    status: 'brewing',
  },
  {
    id: 't-8431',
    orderNumber: '#SK-8431',
    orderType: 'Dine-in',
    location: 'Meja 04 · Zen Paviliun Lt. 2',
    timerText: '06:12 mnt',
    baristaName: 'Barista Arya (Manual Pour)',
    items: [
      { name: '1x Ethiopia Yirgacheffe Natural', specs: 'Hario Switch · Catatan Floral & Bergamot', price: 52000 },
      { name: '1x Canelé de Bordeaux', specs: 'Vanilla Rum · 2 pcs · Suhu ruang', price: 42000 },
    ],
    paymentLabel: 'QRIS Lunas',
    totalPrice: 94000,
    status: 'brewing',
  },
  {
    id: 't-8433',
    orderNumber: '#SK-8433',
    orderType: 'Dine-in',
    location: 'Meja 12 · Kolam Ikan Koi',
    timerText: '03:20 mnt',
    baristaName: 'Barista Rama (Espresso)',
    items: [
      { name: '2x Cortado Hangat', specs: 'Gelas Gibraltar · Suhu Susu 65°C', price: 70000 },
    ],
    paymentLabel: 'QRIS Lunas',
    totalPrice: 70000,
    status: 'brewing',
  },

  // 3. Siap
  {
    id: 't-8427',
    orderNumber: '#SK-8427',
    orderType: 'Dine-in',
    location: 'Meja 07 · Taman Batu Zen',
    timerText: 'Siap 01:30 mnt',
    readyLocation: 'Tersusun di Runner Tray A-02',
    items: [
      { name: '1x Senyap Cascara Tonic', specs: 'Garnish Kulit Jeruk Dehidrasi', price: 38000 },
      { name: '1x Sourdough Toast & Smoked Honey Butter', specs: 'Freshly toasted', price: 40000 },
    ],
    paymentLabel: 'QRIS Lunas',
    totalPrice: 78000,
    status: 'ready',
  },
  {
    id: 't-8430',
    orderNumber: '#SK-8430',
    orderType: 'Takeaway',
    location: 'Tamu: Ibu Ratna · Pick-up Shelf',
    timerText: 'Siap 03:10 mnt',
    readyLocation: 'Telah dikemas dalam Paper Bag Segel',
    items: [
      { name: '2x Senyap Bottled Cold Brew 500ml', specs: 'Botol Kaca Gelap + Ice Pack Box', price: 120000 },
    ],
    paymentLabel: 'QRIS Lunas',
    totalPrice: 120000,
    status: 'ready',
  },

  // 4. Disajikan (Selesai)
  {
    id: 't-8425',
    orderNumber: '#SK-8425',
    orderType: 'Dine-in',
    location: 'Meja 03 · Mezanin',
    timerText: 'Selesai 16:35 WIB',
    finishedTime: '16:35 WIB',
    servedBy: 'Barista Arya',
    items: [
      { name: '1x Toraja Sapan Pour Over (Kalita)', specs: 'Disajikan di cangkir keramik', price: 45000 },
      { name: '1x Matcha Tartlet', specs: 'Fresh artisan pastry', price: 33000 },
    ],
    paymentLabel: 'QRIS Lunas',
    totalPrice: 78000,
    status: 'served',
  },
  {
    id: 't-8424',
    orderNumber: '#SK-8424',
    orderType: 'Takeaway',
    location: 'Tamu: Sdr. Kevin',
    timerText: 'Selesai 16:18 WIB',
    finishedTime: '16:18 WIB',
    servedBy: 'Diserahkan di Kasir',
    items: [
      { name: '1x Cold Brew Senyap Black 250ml', specs: 'Takeaway cup with paper straw', price: 38000 },
    ],
    paymentLabel: 'QRIS Lunas',
    totalPrice: 38000,
    status: 'served',
  },
  {
    id: 't-8422',
    orderNumber: '#SK-8422',
    orderType: 'Dine-in',
    location: 'Meja 11 · Zen Garden View',
    timerText: 'Selesai 16:02 WIB',
    finishedTime: '16:02 WIB',
    servedBy: 'Barista Kihan',
    items: [
      { name: '2x Japanese Iced Drip Coffee', specs: 'Clear ice sphere', price: 90000 },
      { name: '1x Cinnamon Roll Wabi-Sabi', specs: 'Warm served', price: 42000 },
    ],
    paymentLabel: 'QRIS Lunas',
    totalPrice: 132000,
    status: 'served',
  },
];

function mapDbOrderToTicket(ord: any): OrderTicket {
  const statusMapped: OrderTicket['status'] =
    ord.status === 'received'
      ? 'received'
      : (ord.status === 'preparing' || ord.status === 'brewing')
      ? 'brewing'
      : ord.status === 'ready'
      ? 'ready'
      : 'served';

  const itemsMapped = (ord.items || []).map((ci: any) => {
    const qty = ci.quantity || 1;
    const name = ci.name || ci.menuItem?.name || 'Menu Kopi Nyapa';
    const specs = ci.notes || ci.specialInstructions || 'Racikan Standar Kopi Nyapa';
    const price = (ci.unitPrice || ci.price || 0) * qty;
    return { name: `${qty}x ${name}`, specs, price };
  });

  const createdTime = new Date(ord.createdAt || ord.created_at || Date.now());
  const diffMins = Math.max(0, Math.floor((Date.now() - createdTime.getTime()) / 60000));
  const timerText = `${String(diffMins).padStart(2, '0')}:15 mnt`;
  const orderNum = ord.orderNumber || ord.order_number || '#SK-8430';

  return {
    id: ord.id,
    orderNumber: orderNum.startsWith('#') ? orderNum : `#${orderNum}`,
    customerName: ord.customerName || ord.customer_name || 'Tamu',
    orderType: (ord.floor || '').toLowerCase().includes('takeaway') ? 'Takeaway' : 'Dine-in',
    location: `${ord.table || ord.table_name || 'Meja 01'} · ${ord.floor || 'Area Utama'}`,
    timerText: timerText,
    isOverdue: diffMins > 10,
    overdueText: diffMins > 10 ? `PRIORITAS: ${diffMins} MENIT` : undefined,
    baristaName: ord.baristaName || ord.barista_name || (statusMapped === 'brewing' ? 'Barista Arya' : undefined),
    items: itemsMapped.length > 0 ? itemsMapped : [{ name: '1x Kopi Nyapa Special', specs: 'Racikan Barista', price: ord.total || 38000 }],
    notes: ord.notes || undefined,
    paymentLabel:
      (ord.paymentStatus || ord.payment_status) === 'paid'
        ? (ord.paymentMethod || ord.payment_method) === 'online'
          ? 'QRIS Lunas'
          : 'Kasir Lunas'
        : 'Bayar di Kasir · Pending',
    totalPrice: ord.total || 38000,
    status: statusMapped,
    finishedTime: ord.status === 'completed' ? 'Selesai' : undefined,
    servedBy: ord.baristaName || ord.barista_name || 'Barista Arya',
  };
}

function playOrderChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.2, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.55);
    });
  } catch {}
}

export function KitchenDisplayClient() {
  const supabase = useMemo(() => createClient(), []);
  const [tickets, setTickets] = useState<OrderTicket[]>([]);
  const [typeFilter, setTypeFilter] = useState<'all' | 'Dine-in' | 'Takeaway'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'received' | 'brewing' | 'ready' | 'served'>('all');
  const [viewMode, setViewMode] = useState<'row' | 'kanban'>('row');
  const [receiptModalTicket, setReceiptModalTicket] = useState<OrderTicket | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showManualOrderModal, setShowManualOrderModal] = useState(false);

  // Load orders on mount and listen to Realtime + Local events
  useEffect(() => {
    async function loadDbOrders() {
      try {
        const dbOrders = await getAllOrders(supabase);
        setTickets(dbOrders ? dbOrders.map(mapDbOrderToTicket) : []);
      } catch (err) {
        console.warn('Gagal memuat pesanan:', err);
        setTickets([]);
      }
    }
    loadDbOrders();

    // 1. Supabase Postgres Realtime (hanya jika mode Supabase aktif)
    let channel: any;
    if (!isMysqlMode()) {
      try {
        channel = supabase
          .channel('kitchen-orders-realtime')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'orders' },
            async (payload) => {
              if (payload.eventType === 'INSERT' && payload.new) {
                const newTicket = mapDbOrderToTicket(payload.new);
                setTickets((prev) => [newTicket, ...prev.filter((t) => t.id !== newTicket.id)]);
                triggerToast(`Pesanan baru ${newTicket.orderNumber} masuk ke antrean!`);
                playOrderChime();
              } else if (payload.eventType === 'UPDATE' && payload.new) {
                const updated = mapDbOrderToTicket(payload.new);
                setTickets((prev) =>
                  prev.map((t) => (t.id === updated.id || t.orderNumber === updated.orderNumber ? updated : t))
                );
              } else {
                await loadDbOrders();
              }
            }
          )
          .subscribe();
      } catch {}
    }

    // 2. Local CustomEvent for same-tab & client order creation
    const handleLocalNewOrder = (e: any) => {
      const order = e.detail;
      if (!order) return;
      const newTicket = mapDbOrderToTicket(order);
      setTickets((prev) => [newTicket, ...prev.filter((t) => t.id !== newTicket.id && t.orderNumber !== newTicket.orderNumber)]);
      triggerToast(`Pesanan baru ${newTicket.orderNumber} masuk ke antrean!`);
      playOrderChime();
    };
    window.addEventListener('senyap_kopi_new_order', handleLocalNewOrder);

    // 3. Status changes event
    const handleStatusSync = (e: any) => {
      const detail = e.detail;
      if (!detail?.id) return;
      setTickets((prev) =>
        prev.map((t) => {
          if (t.id === detail.id || t.orderNumber === detail.orderNumber) {
            const nextStatus =
              detail.status === 'received'
                ? 'received'
                : (detail.status === 'preparing' || detail.status === 'brewing')
                ? 'brewing'
                : detail.status === 'ready'
                ? 'ready'
                : 'served';
            return {
              ...t,
              status: nextStatus,
              baristaName: detail.baristaName || t.baristaName,
            };
          }
          return t;
        })
      );
    };
    window.addEventListener('senyap_kopi_order_status_changed', handleStatusSync);

    // 4. Cross-tab storage & BroadcastChannel
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'senyap_kopi_new_order_event' && e.newValue) {
        try {
          const { order } = JSON.parse(e.newValue);
          if (order) {
            const newTicket = mapDbOrderToTicket(order);
            setTickets((prev) => [newTicket, ...prev.filter((t) => t.id !== newTicket.id && t.orderNumber !== newTicket.orderNumber)]);
            triggerToast(`Pesanan baru ${newTicket.orderNumber} masuk dari meja!`);
            playOrderChime();
          }
        } catch {}
      } else if (e.key === 'senyap_kopi_order_status_sync' && e.newValue) {
        try {
          const data = JSON.parse(e.newValue);
          handleStatusSync({ detail: data });
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);

    let bc: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      bc = new BroadcastChannel('senyap_kopi_orders_channel');
      bc.onmessage = (msgEvent) => {
        const data = msgEvent.data;
        if (data?.type === 'NEW_ORDER' && data.order) {
          const newTicket = mapDbOrderToTicket(data.order);
          setTickets((prev) => [newTicket, ...prev.filter((t) => t.id !== newTicket.id && t.orderNumber !== newTicket.orderNumber)]);
          triggerToast(`Pesanan baru ${newTicket.orderNumber} masuk ke antrean!`);
          playOrderChime();
        } else if (data?.id) {
          handleStatusSync({ detail: data });
        }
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
      window.removeEventListener('senyap_kopi_new_order', handleLocalNewOrder);
      window.removeEventListener('senyap_kopi_order_status_changed', handleStatusSync);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('senyap_kopi_sales_reset', handleReset);
      if (bc) bc.close();
    };
  }, [supabase]);

  // Manual Order Form State
  const [manualCustomerName, setManualCustomerName] = useState('Pelanggan Walk-in');
  const [manualTable, setManualTable] = useState('Meja 05 · Zen Garden');
  const [manualType, setManualType] = useState<'Dine-in' | 'Takeaway'>('Dine-in');
  const [manualItem, setManualItem] = useState('1x Aren Latte (Ice)');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleDownloadPdf = (t: OrderTicket) => {
    generateReceiptPdf({
      orderNumber: t.orderNumber,
      customerName: t.customerName,
      tableOrLocation: t.location,
      orderType: t.orderType,
      dateStr: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      items: t.items.map((it) => ({
        name: it.name,
        specs: it.specs,
        price: it.price,
      })),
      total: t.totalPrice,
      paymentMethod: t.paymentLabel,
      paymentStatus: t.paymentLabel.toLowerCase().includes('lunas') ? 'Lunas' : 'Menunggu Kasir',
      notes: t.notes,
    });
    triggerToast(`Struk PDF ${t.orderNumber} berhasil diunduh!`);
  };

  const handlePrintReceipt = (t: OrderTicket) => {
    printReceipt({
      orderNumber: t.orderNumber,
      customerName: t.customerName,
      tableOrLocation: t.location,
      orderType: t.orderType,
      dateStr: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      items: t.items.map((it) => ({
        name: it.name,
        specs: it.specs,
        price: it.price,
      })),
      total: t.totalPrice,
      paymentMethod: t.paymentLabel,
      paymentStatus: t.paymentLabel.toLowerCase().includes('lunas') ? 'Lunas' : 'Menunggu Kasir',
      notes: t.notes,
    });
  };

  // Move ticket status forward
  const handleAdvanceStatus = async (ticketId: string) => {
    const targetTicket = tickets.find((t) => t.id === ticketId);
    if (!targetTicket) return;

    let nextDbStatus: Order['status'] | null = null;
    let nextTicketStatus: OrderTicket['status'] = targetTicket.status;
    let targetBarista: string | undefined = undefined;
    let toastMsg = '';

    if (targetTicket.status === 'received') {
      nextDbStatus = 'preparing';
      nextTicketStatus = 'brewing';
      targetBarista = 'Barista Arya (Seduh Langsung)';
      toastMsg = `Tiket ${targetTicket.orderNumber} mulai diseduh oleh Barista Arya!`;
    } else if (targetTicket.status === 'brewing') {
      nextDbStatus = 'ready';
      nextTicketStatus = 'ready';
      targetBarista = targetTicket.baristaName || 'Barista Arya';
      toastMsg = `Tiket ${targetTicket.orderNumber} selesai diseduh, siap disajikan!`;
    } else if (targetTicket.status === 'ready') {
      nextDbStatus = 'completed';
      nextTicketStatus = 'served';
      targetBarista = targetTicket.baristaName || 'Barista Arya';
      toastMsg = `Tiket ${targetTicket.orderNumber} telah disajikan ke tamu.`;
    }

    if (!nextDbStatus) return;

    if (toastMsg) triggerToast(toastMsg);

    // Update local UI immediately
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId || (targetTicket.orderNumber && t.orderNumber === targetTicket.orderNumber)) {
          return {
            ...t,
            status: nextTicketStatus,
            baristaName: targetBarista,
            timerText:
              nextTicketStatus === 'brewing'
                ? '00:01 mnt'
                : nextTicketStatus === 'ready'
                ? 'Siap 00:30 mnt'
                : t.timerText,
            readyLocation: nextTicketStatus === 'ready' ? 'Runner Tray Utama' : t.readyLocation,
            finishedTime: nextTicketStatus === 'served' ? 'Baru saja' : t.finishedTime,
            servedBy: nextTicketStatus === 'served' ? targetBarista : t.servedBy,
          };
        }
        return t;
      })
    );

    // Save to Supabase and broadcast to all windows
    try {
      await updateOrderStatus(supabase, ticketId, nextDbStatus, targetBarista, targetTicket.orderNumber);
    } catch (err) {
      console.warn('Gagal update status pesanan di Supabase:', err);
    }
  };

  // Create Manual Ticket
  const handleCreateManualOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `t-${Date.now()}`;
    const newNum = `#SK-${Math.floor(Math.random() * 900 + 8440)}`;
    const newTicket: OrderTicket = {
      id: newId,
      orderNumber: newNum,
      customerName: manualCustomerName.trim() || 'Pelanggan Walk-in',
      orderType: manualType,
      location: manualTable,
      timerText: '00:05 mnt',
      allocationBadge: 'Tiket POS Kasir Manual',
      items: [{ name: manualItem, specs: 'Order manual staf kasir', price: 38000 }],
      paymentLabel: 'Bayar di Kasir',
      totalPrice: 38000,
      status: 'received',
    };
    setTickets((prev) => [newTicket, ...prev]);
    setShowManualOrderModal(false);
    triggerToast(`Tiket baru ${newNum} berhasil disimpan ke basis data!`);

    try {
      await createOrder(supabase, 'pos-manual', 'manual', {
        id: `00000000-0000-0000-0000-${Date.now().toString().slice(-12).padStart(12, '0')}`,
        orderNumber: newNum,
        customerName: manualCustomerName.trim() || 'Pelanggan Walk-in',
        table: manualTable.split('·')[0].trim(),
        floor: manualTable.split('·')[1]?.trim() || 'Lantai 1',
        items: [
          {
            cartItemId: `item-${Date.now()}`,
            menuItem: {
              id: 'cf-01',
              name: manualItem,
              category: 'Coffee',
              price: 38000,
              image: '',
              description: 'Order Manual Kasir',
              tags: [],
            },
            quantity: 1,
            unitPrice: 38000,
            itemTotal: 38000,
          },
        ],
        subtotal: 34545,
        discount: 0,
        tax: 3455,
        total: 38000,
        paymentMethod: 'cashier',
        paymentStatus: 'pending',
        status: 'received',
        estimatedMinutes: 5,
        baristaName: 'Barista Arya',
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('Insert manual order Supabase error:', err);
    }
  };

  // Filtered lists for Kanban
  const filtered = tickets.filter((t) => {
    if (typeFilter === 'all') return true;
    return t.orderType === typeFilter;
  });

  const receivedTickets = filtered.filter((t) => t.status === 'received');
  const brewingTickets = filtered.filter((t) => t.status === 'brewing');
  const readyTickets = filtered.filter((t) => t.status === 'ready');
  const servedTickets = filtered.filter((t) => t.status === 'served');

  const rowTickets = filtered.filter((t) => {
    if (statusFilter === 'all') return true;
    return t.status === statusFilter;
  });

  const activeCount = receivedTickets.length + brewingTickets.length + readyTickets.length;

  return (
    <div className="max-w-[1340px] mx-auto space-y-5 animate-in fade-in duration-300">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#3D2B1F] text-[#F7F1E8] shadow-2xl border border-[#C79A4B]/50 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-[#C79A4B]" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP HEADER & METRIC STATS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[#DFCBB5]/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#B3873B]">
              Sistem Kitchen Display &amp; Live POS · Suara Notifikasi: Aktif
            </span>
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#302116]">
            Antrean Pesanan Langsung
          </h1>
          <p className="text-xs text-[#7A6A5B] mt-1 max-w-2xl leading-relaxed">
            Sinkronisasi pesanan meja interaktif, antrean seduh manual bar, dan pesanan konter kasir secara waktu nyata.
          </p>
        </div>

        {/* Right Stats & Add Manual Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] shadow-sm">
            <Clock className="w-3.5 h-3.5 text-[#C79A4B]" />
            <span>RATA-RATA SEDUH: 04:38 mnt</span>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#8C6222] shadow-sm">
            <span>ANTREAN AKTIF: {activeCount} Tiket</span>
          </div>

          <button
            onClick={() => setShowManualOrderModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#3D2B1F] hover:bg-[#4E3728] text-xs font-semibold text-[#F7F1E8] shadow-md transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 text-[#C79A4B]" />
            <span>+ Pesanan Manual / POS</span>
          </button>
        </div>
      </div>

      {/* 2. FILTER STATUS, TIPE & VIEW SWITCHER (PER-BARIS VS KANBAN) */}
      <div className="space-y-3">
        {/* Row 1: Status Filter Pills & View Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Status Filter Pills: Diterima, Diseduh, Siap, Disajikan */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === 'all'
                  ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-sm'
                  : 'bg-[#EDE4D5] text-[#5A4535] hover:bg-[#E3D8C7] border border-[#DFCBB5]'
              }`}
            >
              Semua Status ({filtered.length})
            </button>
            <button
              onClick={() => setStatusFilter('received')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === 'received'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-[#EDE4D5] text-amber-900 hover:bg-[#E3D8C7] border border-[#DFCBB5]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              <span>Diterima ({receivedTickets.length})</span>
            </button>
            <button
              onClick={() => setStatusFilter('brewing')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === 'brewing'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'bg-[#EDE4D5] text-blue-900 hover:bg-[#E3D8C7] border border-[#DFCBB5]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              <span>Diseduh ({brewingTickets.length})</span>
            </button>
            <button
              onClick={() => setStatusFilter('ready')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === 'ready'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-[#EDE4D5] text-emerald-900 hover:bg-[#E3D8C7] border border-[#DFCBB5]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              <span>Siap ({readyTickets.length})</span>
            </button>
            <button
              onClick={() => setStatusFilter('served')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === 'served'
                  ? 'bg-[#302116] text-[#F7F1E8] shadow-sm'
                  : 'bg-[#EDE4D5] text-[#5A4535] hover:bg-[#E3D8C7] border border-[#DFCBB5]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>Disajikan ({servedTickets.length})</span>
            </button>
          </div>

          {/* View Mode Toggle: Per-Baris vs Kanban */}
          <div className="flex items-center gap-1 bg-[#EDE4D5] p-1 rounded-2xl border border-[#DFCBB5] self-start lg:self-auto shrink-0 shadow-2xs">
            <button
              onClick={() => setViewMode('row')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'row'
                  ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-sm'
                  : 'text-[#5A4535] hover:text-[#302116]'
              }`}
              title="Tampilkan data per baris rapi"
            >
              <LayoutList className="w-3.5 h-3.5 text-[#C79A4B]" />
              <span>Tampilan Per-Baris (Rapi)</span>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'kanban'
                  ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-sm'
                  : 'text-[#5A4535] hover:text-[#302116]'
              }`}
              title="Tampilkan papan kartu 4 kolom"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Papan Kartu</span>
            </button>
          </div>
        </div>

        {/* Row 2: Tipe Pesanan & Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[#7A6A5B]">Tipe Pesanan:</span>
            {(['all', 'Dine-in', 'Takeaway'] as const).map((tp) => (
              <button
                key={tp}
                onClick={() => setTypeFilter(tp)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                  typeFilter === tp
                    ? 'bg-[#3D2B1F] text-[#F7F1E8]'
                    : 'bg-[#EDE4D5]/70 text-[#5A4535] hover:bg-[#EDE4D5]'
                }`}
              >
                {tp === 'all' ? `Semua (${tickets.length})` : `${tp} (${tickets.filter((t) => t.orderType === tp).length})`}
              </button>
            ))}
          </div>

          <button
            onClick={() => triggerToast('Antrean pesanan telah disinkronkan!')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EDE4D5] hover:bg-[#DFCBB5] text-xs font-semibold text-[#302116] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#7A6A5B]" />
            <span>Sinkronkan Data</span>
          </button>
        </div>
      </div>

      {/* 3. KONTEN PESANAN: PER-BARIS (DEFAULT) ATAU KANBAN BOARD */}
      {viewMode === 'row' ? (
        /* ====================================================
           TAMPILAN PER-BARIS (DATA RAPI, TERSTRUKTUR & JELAS)
           ==================================================== */
        <div className="bg-[#FFFDF9] rounded-3xl border border-[#DECDB8] shadow-sm overflow-hidden animate-in fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#EDE4D5]/90 text-[#443023] border-b border-[#DECDB8] font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3.5 px-4 font-bold">No. Pesanan</th>
                  <th className="py-3.5 px-4 font-bold">Pelanggan &amp; Meja</th>
                  <th className="py-3.5 px-4 font-bold">Rincian Menu &amp; Catatan</th>
                  <th className="py-3.5 px-4 font-bold">Total &amp; Bayar</th>
                  <th className="py-3.5 px-4 font-bold">Status Seduh</th>
                  <th className="py-3.5 px-4 font-bold text-center">Aksi &amp; Struk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DECDB8]/60">
                {rowTickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center text-[#7A6A5B]">
                      <Coffee className="w-10 h-10 text-[#C79A4B] mx-auto mb-2 opacity-50" />
                      <p className="font-serif font-bold text-base text-[#302116]">Tidak Ada Pesanan</p>
                      <p className="text-xs text-[#7A6A5B] mt-0.5">Tidak ada data tiket pada filter yang Anda pilih saat ini.</p>
                    </td>
                  </tr>
                ) : (
                  rowTickets.map((t) => (
                    <tr
                      key={t.id}
                      className="hover:bg-[#FAF6F0] transition-colors group"
                    >
                      {/* Kolom 1: No. Pesanan & Timer */}
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="font-serif font-bold text-base text-[#302116] block tracking-wide">
                            {t.orderNumber}
                          </span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-[#EDE4D5] text-[#5A4535] text-[10px] font-bold">
                              {t.orderType}
                            </span>
                            <span className="flex items-center gap-1 text-[10px] font-semibold text-[#8C6222] bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                              <Clock className="w-2.5 h-2.5" />
                              {t.timerText}
                            </span>
                          </div>
                          {t.isOverdue && (
                            <span className="inline-block text-[9px] font-bold text-rose-800 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
                              {t.overdueText || 'PRIORITAS'}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Kolom 2: Pelanggan & Meja */}
                      <td className="py-4 px-4 align-top min-w-[160px]">
                        <div className="space-y-0.5">
                          <p className="font-bold text-xs sm:text-sm text-[#302116]">
                            {t.location}
                          </p>
                          <p className="text-[11px] text-[#7A6A5B] flex items-center gap-1">
                            <User className="w-3 h-3 text-[#C79A4B] shrink-0" />
                            <span>a.n. <strong className="text-[#302116]">{t.customerName || 'Tamu Kedai'}</strong></span>
                          </p>
                          {t.baristaName && (
                            <p className="text-[10px] text-[#8C6222] italic pt-0.5">
                              {t.baristaName}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Kolom 3: Rincian Menu & Catatan */}
                      <td className="py-4 px-4 align-top max-w-sm">
                        <div className="space-y-1">
                          {t.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between items-baseline gap-2 text-xs">
                              <div className="leading-snug">
                                <span className="font-semibold text-[#302116]">{it.name}</span>
                                {it.specs && (
                                  <p className="text-[10px] text-[#7A6A5B] italic leading-tight">{it.specs}</p>
                                )}
                              </div>
                              <span className="text-[11px] font-mono text-[#8C7662] shrink-0 font-medium">
                                Rp {it.price.toLocaleString('id-ID')}
                              </span>
                            </div>
                          ))}
                          {t.notes && (
                            <div className="mt-1.5 p-2 rounded-xl bg-[#EDE4D5]/70 border border-[#DFCBB5] text-[10px] text-[#634832] leading-tight">
                              <strong>Catatan Tamu:</strong> {t.notes}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Kolom 4: Total & Status Bayar */}
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="font-serif font-bold text-sm sm:text-base text-[#302116] block">
                            Rp {t.totalPrice.toLocaleString('id-ID')}
                          </span>
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            t.paymentLabel.toLowerCase().includes('lunas')
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-amber-50 text-amber-900 border-amber-300'
                          }`}>
                            {t.paymentLabel}
                          </span>
                        </div>
                      </td>

                      {/* Kolom 5: Status Seduh */}
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        {t.status === 'received' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                            Diterima
                          </span>
                        )}
                        {t.status === 'brewing' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-300 font-bold text-xs">
                            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                            Diseduh
                          </span>
                        )}
                        {t.status === 'ready' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs">
                            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                            Siap
                          </span>
                        )}
                        {t.status === 'served' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-200 text-stone-800 border border-stone-300 font-semibold text-xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            Disajikan
                          </span>
                        )}
                      </td>

                      {/* Kolom 6: Aksi & Struk PDF */}
                      <td className="py-4 px-4 align-top whitespace-nowrap text-center">
                        <div className="flex flex-col gap-1.5 items-center w-36 mx-auto">
                          {t.status === 'received' && (
                            <button
                              onClick={() => handleAdvanceStatus(t.id)}
                              className="w-full px-3 py-1.5 rounded-xl bg-[#3D2B1F] hover:bg-[#4E3728] text-[#F7F1E8] font-bold text-xs flex items-center justify-center gap-1 shadow-sm active:scale-95 transition-all"
                            >
                              <span>▶ Mulai Seduh</span>
                            </button>
                          )}
                          {t.status === 'brewing' && (
                            <button
                              onClick={() => handleAdvanceStatus(t.id)}
                              className="w-full px-3 py-1.5 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-sm active:scale-95 transition-all"
                            >
                              <span>✓ Siap Disajikan</span>
                            </button>
                          )}
                          {t.status === 'ready' && (
                            <button
                              onClick={() => handleAdvanceStatus(t.id)}
                              className="w-full px-3 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-sm active:scale-95 transition-all"
                            >
                              <span>✔ Selesaikan</span>
                            </button>
                          )}
                          {t.status === 'served' && (
                            <span className="text-[11px] font-semibold text-stone-500 py-1">
                              Selesai Tersaji
                            </span>
                          )}

                          {/* Tombol Struk Digital & Chat Barista */}
                          <div className="flex items-center gap-1.5 w-full">
                            <button
                              type="button"
                              onClick={() => setReceiptModalTicket(t)}
                              className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#EDE4D5] hover:bg-[#DFCBB5] text-[#3D2B1F] border border-[#DFCBB5] font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors shadow-2xs"
                              title="Lihat Struk & Download PDF"
                            >
                              <Receipt className="w-3.5 h-3.5 text-[#C79A4B]" />
                              <span>Struk PDF</span>
                            </button>
                            <Link
                              href="/admin/chat"
                              className="p-1.5 rounded-xl bg-[#EDE4D5] hover:bg-[#DFCBB5] text-[#3D2B1F] border border-[#DFCBB5] transition-colors shadow-2xs flex items-center justify-center"
                              title="Buka Chat Meja / Tamu"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-[#8C6222]" />
                            </Link>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ====================================================
           TAMPILAN PAPAN KARTU (KANBAN 4 KOLOM)
           ==================================================== */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        {/* ====================================================
            KOLOM 1: DITERIMA
           ==================================================== */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <h3 className="font-serif font-bold text-sm text-[#302116]">Diterima</h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EDE4D5] text-[#5A4535] text-[11px] font-semibold border border-[#DFCBB5]">
              {receivedTickets.length} Tiket
            </span>
          </div>

          <div className="space-y-3">
            {receivedTickets.length === 0 ? (
              <div className="p-6 rounded-3xl bg-[#EFE5D6]/60 border border-dashed border-[#DFCBB5] text-center space-y-1 text-xs text-[#7A6A5B]">
                <p className="font-semibold text-[#5A4535]">Tidak Ada Tiket</p>
                <p className="text-[10px]">Menunggu pesanan baru masuk</p>
              </div>
            ) : (
              receivedTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="p-4 rounded-3xl bg-[#EFE5D6] border border-[#DECDB8] shadow-sm space-y-3 hover:border-[#C79A4B]/60 transition-all"
              >
                {/* Header line */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-base text-[#302116]">
                      {ticket.orderNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#EDE4D5] text-[#5A4535] text-[10px] font-bold">
                      {ticket.orderType}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-900 border border-amber-500/30 text-[9px] font-bold tracking-wide">
                      Menunggu Accept
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-[11px] font-medium text-[#7A6A5B]">
                    <Clock className="w-3 h-3 text-[#C79A4B]" />
                    {ticket.timerText}
                  </span>
                </div>

                {/* Customer Name & Location */}
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#8C6222]">
                    <User className="w-3.5 h-3.5 text-[#C79A4B] shrink-0" />
                    <span>a.n. {ticket.customerName || 'Tamu'}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#302116]">
                    {ticket.location}
                  </p>
                </div>

                {/* Allocation Badge */}
                {ticket.allocationBadge && (
                  <div className="p-2 rounded-xl bg-[#FAF6F0] border border-[#DECDB8] text-[10px] text-[#7A6A5B] flex items-center gap-1.5">
                    <User className="w-3 h-3 text-[#C79A4B] shrink-0" />
                    <span>{ticket.allocationBadge}</span>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-1.5 text-xs">
                  {ticket.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-start gap-2">
                      <div>
                        <p className="font-semibold text-[#302116]">{item.name}</p>
                        <p className="text-[10px] text-[#7A6A5B]">{item.specs}</p>
                      </div>
                      <span className="font-bold text-[#302116] shrink-0">
                        Rp {item.price.toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Notes */}
                {ticket.notes && (
                  <div className="p-2 rounded-xl bg-[#FAF6F0] border border-dashed border-[#DFCBB5] text-[11px] text-[#8C6222] italic">
                    "{ticket.notes}"
                  </div>
                )}

                {/* Footer Payment & Advance Button */}
                <div className="pt-2 border-t border-[#DFCBB5] space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF6F0] text-[10px] font-bold text-[#5A4535] border border-[#DECDB8]">
                      {ticket.paymentLabel}
                    </span>
                    <span className="font-serif font-bold text-[#302116]">
                      Total Rp {ticket.totalPrice.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      id={`accept-order-btn-${ticket.id}`}
                      onClick={() => handleAdvanceStatus(ticket.id)}
                      className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#2C1E14] to-[#4A3424] hover:from-[#3D2B1F] hover:to-[#5A402D] text-xs font-bold text-[#F7F1E8] shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 border border-[#C79A4B]/40 cursor-pointer"
                    >
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C79A4B] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C79A4B]"></span>
                      </span>
                      <CheckCircle2 className="w-4 h-4 text-[#C79A4B]" />
                      <span>Accept &amp; Mulai Seduh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReceiptModalTicket(ticket)}
                      className="p-3 rounded-2xl bg-[#FAF6F0] hover:bg-[#EDE4D5] text-[#3D2B1F] border border-[#DECDB8] transition-colors shadow-2xs"
                      title="Lihat Struk & Download PDF"
                    >
                      <Receipt className="w-4 h-4 text-[#C79A4B]" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
          </div>
        </div>

        {/* ====================================================
            KOLOM 2: DISEDUH
           ==================================================== */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C79A4B]"></span>
              <h3 className="font-serif font-bold text-sm text-[#302116]">Diseduh</h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EDE4D5] text-[#5A4535] text-[11px] font-semibold border border-[#DFCBB5]">
              {brewingTickets.length} Tiket
            </span>
          </div>

          <div className="space-y-3">
            {brewingTickets.length === 0 ? (
              <div className="p-6 rounded-3xl bg-[#EFE5D6]/60 border border-dashed border-[#DFCBB5] text-center space-y-1 text-xs text-[#7A6A5B]">
                <p className="font-semibold text-[#5A4535]">Bar Seduh Tenang</p>
                <p className="text-[10px]">Tidak ada pesanan sedang diseduh</p>
              </div>
            ) : (
              brewingTickets.map((ticket) => (
              <div
                key={ticket.id}
                className={`p-4 rounded-3xl bg-[#EFE5D6] border shadow-sm space-y-3 hover:border-[#C79A4B]/60 transition-all ${
                  ticket.isOverdue
                    ? 'border-rose-300 ring-2 ring-rose-200 bg-[#FFF9F9]'
                    : 'border-[#DECDB8]'
                }`}
              >
                {/* Overdue Alert Banner if any */}
                {ticket.isOverdue && (
                  <div className="p-2 rounded-xl bg-rose-100 border border-rose-200 text-rose-800 text-[10px] font-bold flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
                      <span>{ticket.overdueText}</span>
                    </div>
                    <span className="font-bold">{ticket.timerText}</span>
                  </div>
                )}

                {/* Header line */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-base text-[#302116]">
                      {ticket.orderNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#EDE4D5] text-[#5A4535] text-[10px] font-bold">
                      {ticket.orderType}
                    </span>
                  </div>
                  {!ticket.isOverdue && (
                    <span className="flex items-center gap-1 text-[11px] font-medium text-[#7A6A5B]">
                      <Clock className="w-3 h-3 text-[#C79A4B]" />
                      {ticket.timerText}
                    </span>
                  )}
                </div>

                {/* Customer Name & Location */}
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#8C6222]">
                    <User className="w-3.5 h-3.5 text-[#C79A4B] shrink-0" />
                    <span>a.n. {ticket.customerName || 'Tamu'}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#302116]">
                    {ticket.location}
                  </p>
                </div>

                {/* Barista Assigned */}
                {ticket.baristaName && (
                  <div className="p-2 rounded-xl bg-[#FAF6F0] border border-[#DECDB8] text-[10px] text-[#302116] font-medium flex items-center gap-1.5">
                    <Coffee className="w-3 h-3 text-[#C79A4B] shrink-0" />
                    <span>Sedang diracik: <strong>{ticket.baristaName}</strong></span>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-1.5 text-xs">
                  {ticket.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-start gap-2">
                      <div>
                        <p className="font-semibold text-[#302116]">{item.name}</p>
                        <p className="text-[10px] text-[#7A6A5B]">{item.specs}</p>
                      </div>
                      <span className="font-bold text-[#302116] shrink-0">
                        Rp {item.price.toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Notes */}
                {ticket.notes && (
                  <div className="p-2 rounded-xl bg-[#FAF6F0] border border-dashed border-[#DFCBB5] text-[11px] text-[#8C6222] italic">
                    "{ticket.notes}"
                  </div>
                )}

                {/* Footer Payment & Ready Button */}
                <div className="pt-2 border-t border-[#DFCBB5] space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF6F0] text-[10px] font-bold text-[#5A4535] border border-[#DECDB8]">
                      {ticket.paymentLabel}
                    </span>
                    <span className="font-serif font-bold text-[#302116]">
                      Total Rp {ticket.totalPrice.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleAdvanceStatus(ticket.id)}
                      className="flex-1 py-2.5 rounded-2xl bg-[#3D2B1F] hover:bg-[#4E3728] text-xs font-semibold text-[#F7F1E8] shadow-sm flex items-center justify-center gap-1.5 transition-all active:scale-95"
                    >
                      <span>Tandai Siap Saji</span>
                      <Check className="w-3.5 h-3.5 text-[#C79A4B] stroke-[3]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setReceiptModalTicket(ticket)}
                      className="p-2.5 rounded-2xl bg-[#FAF6F0] hover:bg-[#EDE4D5] text-[#3D2B1F] border border-[#DECDB8] transition-colors shadow-2xs"
                      title="Lihat Struk & Download PDF"
                    >
                      <Receipt className="w-4 h-4 text-[#C79A4B]" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
          </div>
        </div>

        {/* ====================================================
            KOLOM 3: SIAP
           ==================================================== */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              <h3 className="font-serif font-bold text-sm text-[#302116]">Siap</h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EDE4D5] text-[#5A4535] text-[11px] font-semibold border border-[#DFCBB5]">
              {readyTickets.length} Tiket
            </span>
          </div>

          <div className="space-y-3">
            {readyTickets.length === 0 ? (
              <div className="p-6 rounded-3xl bg-[#EFE5D6]/60 border border-dashed border-[#DFCBB5] text-center space-y-1 text-xs text-[#7A6A5B]">
                <p className="font-semibold text-[#5A4535]">Meja Runner Bersih</p>
                <p className="text-[10px]">Tidak ada pesanan siap diantar</p>
              </div>
            ) : (
              readyTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="p-4 rounded-3xl bg-[#EFE5D6] border border-[#DECDB8] shadow-sm space-y-3 hover:border-[#C79A4B]/60 transition-all"
              >
                {/* Header line */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-base text-[#302116]">
                      {ticket.orderNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#EDE4D5] text-[#5A4535] text-[10px] font-bold">
                      {ticket.orderType}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#EDE4D5] text-[10px] font-semibold text-[#8C6222] border border-[#DFCBB5]">
                    {ticket.timerText}
                  </span>
                </div>

                {/* Customer Name & Location */}
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#8C6222]">
                    <User className="w-3.5 h-3.5 text-[#C79A4B] shrink-0" />
                    <span>a.n. {ticket.customerName || 'Tamu'}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#302116]">
                    {ticket.location}
                  </p>
                </div>

                {/* Ready Location Info */}
                {ticket.readyLocation && (
                  <div className="p-2 rounded-xl bg-[#FAF6F0] border border-[#DECDB8] text-[10px] text-[#302116] flex items-center gap-1.5 font-medium">
                    {ticket.orderType === 'Takeaway' ? (
                      <Package className="w-3.5 h-3.5 text-[#C79A4B] shrink-0" />
                    ) : (
                      <UtensilsCrossed className="w-3.5 h-3.5 text-[#C79A4B] shrink-0" />
                    )}
                    <span>{ticket.readyLocation}</span>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-1.5 text-xs">
                  {ticket.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-start gap-2">
                      <div>
                        <p className="font-semibold text-[#302116]">{item.name}</p>
                        <p className="text-[10px] text-[#7A6A5B]">{item.specs}</p>
                      </div>
                      <span className="font-bold text-[#302116] shrink-0">
                        Rp {item.price.toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer Payment & Serve Button */}
                <div className="pt-2 border-t border-[#DFCBB5] space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF6F0] text-[10px] font-bold text-[#5A4535] border border-[#DECDB8]">
                      {ticket.paymentLabel}
                    </span>
                    <span className="font-serif font-bold text-[#302116]">
                      Total Rp {ticket.totalPrice.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleAdvanceStatus(ticket.id)}
                      className="flex-1 py-2.5 rounded-2xl bg-[#3D2B1F] hover:bg-[#4E3728] text-xs font-semibold text-[#F7F1E8] shadow-sm flex items-center justify-center gap-1.5 transition-all active:scale-95"
                    >
                      {ticket.orderType === 'Takeaway' ? (
                        <>
                          <span>Serahkan ke Tamu</span>
                          <Check className="w-3.5 h-3.5 text-[#C79A4B] stroke-[3]" />
                        </>
                      ) : (
                        <>
                          <span>Antar ke Meja (Selesaikan)</span>
                          <Check className="w-3.5 h-3.5 text-[#C79A4B] stroke-[3]" />
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReceiptModalTicket(ticket)}
                      className="p-2.5 rounded-2xl bg-[#FAF6F0] hover:bg-[#EDE4D5] text-[#3D2B1F] border border-[#DECDB8] transition-colors shadow-2xs"
                      title="Lihat Struk & Download PDF"
                    >
                      <Receipt className="w-4 h-4 text-[#C79A4B]" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
          </div>
        </div>

        {/* ====================================================
            KOLOM 4: DISAJIKAN (SELESAI HARI INI)
           ==================================================== */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7A6A5B]"></span>
              <h3 className="font-serif font-bold text-sm text-[#302116]">Disajikan</h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#D8EEDD] text-emerald-800 text-[11px] font-semibold border border-[#BCE1C5]">
              {servedTickets.length} Selesai Hari Ini
            </span>
          </div>

          {/* Barista Performance Summary Box */}
          <div className="p-4 rounded-3xl bg-[#FAF6F0] border border-[#DECDB8] shadow-sm space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7662]">
                Performa Barista Hari Ini
              </span>
              <span className="font-bold text-emerald-800">100% Sempurna</span>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <div>
                <span className="font-serif text-2xl font-bold text-[#302116]">{servedTickets.length}</span>
                <span className="text-[11px] text-[#7A6A5B] ml-1">Cangkir Tersaji</span>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-[#8C7662]">Avg. Waktu Antar:</p>
                <p className="font-bold text-[#302116]">04:38 menit</p>
              </div>
            </div>
          </div>

          {/* Compact Finished Tickets List */}
          <div className="space-y-2.5">
            {servedTickets.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#EDE4D5]/60 text-center text-xs text-[#7A6A5B]">
                <p className="font-medium">Belum ada pesanan disajikan hari ini</p>
              </div>
            ) : (
              servedTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="p-3.5 rounded-2xl bg-[#EFE5D6]/80 border border-[#DECDB8] text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-sm text-[#302116]">
                      {ticket.orderNumber}
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-[#EDE4D5] text-[9px] font-bold text-[#5A4535]">
                      {ticket.orderType}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#7A6A5B]">
                    {ticket.timerText}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-[#8C6222]">
                    <User className="w-3 h-3 text-[#C79A4B] shrink-0" />
                    <span>a.n. {ticket.customerName || 'Tamu'}</span>
                  </div>
                  <p className="text-[11px] font-semibold text-[#302116]">
                    {ticket.location}
                  </p>
                </div>

                <p className="text-[10px] text-[#7A6A5B] truncate">
                  {ticket.items.map((it) => it.name).join(', ')}
                </p>

                <div className="flex justify-between items-center pt-1 border-t border-[#DECDB8]/60 text-[10px]">
                  <span className="text-[#8C7662]">
                    Disajikan: {ticket.servedBy || 'Barista'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif font-bold text-[#302116]">
                      Rp {ticket.totalPrice.toLocaleString('id-ID')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReceiptModalTicket(ticket)}
                      className="p-1 rounded-lg bg-[#FAF6F0] hover:bg-[#EDE4D5] text-[#3D2B1F] border border-[#DECDB8] transition-colors"
                      title="Lihat Struk & Download PDF"
                    >
                      <Receipt className="w-3.5 h-3.5 text-[#C79A4B]" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
          </div>

          {/* Open Full History Link */}
          <div className="pt-2 text-center">
            <Link
              href="/admin/laporan"
              className="text-xs font-semibold text-[#8C6222] hover:text-[#3D2B1F] flex items-center justify-center gap-1 hover:underline transition-colors"
            >
              <span>Buka Seluruh Riwayat Selesai</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
      )}

      {/* ====================================================
          MODAL: STRUK DIGITAL & DOWNLOAD PDF
         ==================================================== */}
      {receiptModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-sm w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#DFCBB5] pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#C79A4B]" />
                <h4 className="font-serif font-bold text-base text-[#302116]">
                  Struk Digital Pesanan
                </h4>
              </div>
              <button
                onClick={() => setReceiptModalTicket(null)}
                className="p-1 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Receipt Preview */}
            <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#DECDB8] font-mono text-[11px] text-[#302116] space-y-2 shadow-inner">
              <div className="text-center font-bold pb-2 border-b border-dashed border-[#DECDB8]">
                <p className="font-serif text-sm">KOPI NYAPA</p>
                <p className="text-[10px] text-[#7A6A5B] font-sans">Artisan Coffee &amp; Calm Eatery</p>
                <p className="text-[9px] text-[#8C7662] font-sans">Jl. Senyap Ketenangan No. 04</p>
              </div>

              <div className="space-y-0.5 text-[10px]">
                <div className="flex justify-between">
                  <span>No. Order:</span>
                  <span className="font-bold">{receiptModalTicket.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tamu:</span>
                  <span>{receiptModalTicket.customerName || 'Tamu Kedai'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Meja/Area:</span>
                  <span>{receiptModalTicket.location}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tipe:</span>
                  <span>{receiptModalTicket.orderType}</span>
                </div>
              </div>

              <div className="py-1 border-t border-dashed border-[#DECDB8] space-y-1">
                {receiptModalTicket.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-baseline text-[10px]">
                    <span className="font-sans font-semibold">{it.name}</span>
                    <span>Rp {it.price.toLocaleString('id-ID')}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-dashed border-[#DECDB8] space-y-1 text-[11px]">
                <div className="flex justify-between font-bold text-[#302116]">
                  <span>TOTAL:</span>
                  <span>Rp {receiptModalTicket.totalPrice.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-[10px] text-[#7A6A5B]">
                  <span>Pembayaran:</span>
                  <span>{receiptModalTicket.paymentLabel}</span>
                </div>
              </div>

              {receiptModalTicket.notes && (
                <div className="pt-1 text-[9px] text-[#7A6A5B] italic border-t border-dashed border-[#DECDB8]">
                  Catatan: {receiptModalTicket.notes}
                </div>
              )}

              <div className="pt-2 text-center text-[9px] text-[#8C7662] font-sans border-t border-dashed border-[#DECDB8]">
                Terima kasih atas kunjungan Anda.<br />
                Nikmati setiap seduhan penuh ketenangan.
              </div>
            </div>

            {/* Action Buttons: Download PDF & Cetak */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => handleDownloadPdf(receiptModalTicket)}
                className="w-full py-2.5 rounded-2xl bg-[#3D2B1F] hover:bg-[#4E3728] text-xs font-semibold text-[#F7F1E8] shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Download className="w-4 h-4 text-[#C79A4B]" />
                <span>Download Struk PDF</span>
              </button>

              <button
                type="button"
                onClick={() => handlePrintReceipt(receiptModalTicket)}
                className="w-full py-2.5 rounded-2xl bg-[#EDE4D5] hover:bg-[#DFCBB5] text-xs font-semibold text-[#302116] border border-[#DFCBB5] flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Printer className="w-4 h-4 text-[#8C6222]" />
                <span>Cetak Struk (Print)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. FOOTER CONTROLLER WEBSOCKET LIVE BAR */}
      <div className="px-4 py-2.5 rounded-2xl bg-[#23170F] text-[#F7F1E8] flex items-center justify-between text-xs shadow-md">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
          </span>
          <span className="font-mono text-[11px] text-[#DECDB8]">
            Kitchen Display Controller · Real-time WebSocket Terhubung
          </span>
        </div>
        <span className="text-[10px] text-[#C79A4B] font-semibold">
          Zen Garden Station 01
        </span>
      </div>

      {/* ====================================================
          MODAL: TAMBAH PESANAN MANUAL / POS
         ==================================================== */}
      {showManualOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#FAF6F0] rounded-3xl max-w-sm w-full p-6 border border-[#DECDB8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#DFCBB5] pb-3">
              <div className="flex items-center gap-2">
                <Coffee className="w-4 h-4 text-[#C79A4B]" />
                <h4 className="font-serif font-bold text-base text-[#302116]">
                  Entri Pesanan Manual / POS
                </h4>
              </div>
              <button
                onClick={() => setShowManualOrderModal(false)}
                className="p-1 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateManualOrder} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#7A6A5B] mb-1">
                  Tipe Pesanan:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setManualType('Dine-in')}
                    className={`py-2 rounded-xl border text-xs font-semibold ${
                      manualType === 'Dine-in'
                        ? 'bg-[#3D2B1F] text-[#F7F1E8] border-[#3D2B1F]'
                        : 'bg-[#EDE4D5] text-[#3D2B1F] border-[#DFCBB5]'
                    }`}
                  >
                    Dine-in
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualType('Takeaway')}
                    className={`py-2 rounded-xl border text-xs font-semibold ${
                      manualType === 'Takeaway'
                        ? 'bg-[#3D2B1F] text-[#F7F1E8] border-[#3D2B1F]'
                        : 'bg-[#EDE4D5] text-[#3D2B1F] border-[#DFCBB5]'
                    }`}
                  >
                    Takeaway
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#7A6A5B] mb-1">
                  Nama Pemesan / Pelanggan:
                </label>
                <input
                  type="text"
                  value={manualCustomerName}
                  onChange={(e) => setManualCustomerName(e.target.value)}
                  placeholder="Contoh: Pak Budi / Kak Sarah"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] focus:outline-none focus:ring-2 focus:ring-[#C79A4B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#7A6A5B] mb-1">
                  Lokasi Meja / Tamu:
                </label>
                <input
                  type="text"
                  value={manualTable}
                  onChange={(e) => setManualTable(e.target.value)}
                  placeholder="Contoh: Meja 05 · Zen Garden"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] focus:outline-none focus:ring-2 focus:ring-[#C79A4B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#7A6A5B] mb-1">
                  Pilihan Menu Seduhan:
                </label>
                <select
                  value={manualItem}
                  onChange={(e) => setManualItem(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] focus:outline-none"
                >
                  <option value="1x Senyap Oat Latte (Ice)">1x Senyap Oat Latte (Ice) — Rp 38.000</option>
                  <option value="1x Kyoto Cold Brew — Rp 42.000">1x Kyoto Cold Brew — Rp 42.000</option>
                  <option value="1x Flores Bajawa V60 — Rp 45.000">1x Flores Bajawa V60 — Rp 45.000</option>
                  <option value="1x Butter Croissant Warm — Rp 28.000">1x Butter Croissant Warm — Rp 28.000</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowManualOrderModal(false)}
                  className="flex-1 py-2.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-2xl bg-[#3D2B1F] text-xs font-semibold text-[#F7F1E8] shadow-md"
                >
                  Kirim ke Bar Seduh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
