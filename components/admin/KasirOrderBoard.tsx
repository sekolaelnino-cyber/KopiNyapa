'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { updateOrderStatus, getAllOrders } from '@/lib/queries';

type OrderStatus = 'received' | 'preparing' | 'ready' | 'completed';

interface OrderRow {
  id: string;
  order_number: string;
  customer_name?: string;
  table_name: string;
  floor: string;
  items: { menuItem: { name: string }; quantity: number }[];
  total: number;
  payment_method: 'online' | 'cashier';
  payment_status: 'paid' | 'pending';
  status: OrderStatus;
  created_at: string;
}

const COLUMNS: { key: OrderStatus; label: string; next: OrderStatus | null }[] = [
  { key: 'received', label: 'Diterima', next: 'preparing' },
  { key: 'preparing', label: 'Diseduh', next: 'ready' },
  { key: 'ready', label: 'Siap', next: 'completed' },
  { key: 'completed', label: 'Disajikan', next: null },
];

function elapsedMinutes(createdAt: string) {
  return Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
}

export function KasirOrderBoard({ initialOrders }: { initialOrders: OrderRow[] }) {
  const [orders, setOrders] = useState<OrderRow[]>(initialOrders);
  const supabase = createClient();

  // Auto-sync polling every 3 seconds to receive cross-device orders in real-time
  useEffect(() => {
    const refreshOrders = async () => {
      try {
        const all = await getAllOrders(supabase);
        if (all && all.length > 0) {
          const mapped: OrderRow[] = all.map((o: any) => ({
            id: o.id,
            order_number: o.orderNumber || o.order_number,
            customer_name: o.customerName || o.customer_name || 'Tamu',
            table_name: o.table || o.table_name,
            floor: o.floor,
            items: o.items,
            total: o.total,
            payment_method: o.paymentMethod || o.payment_method,
            payment_status: o.paymentStatus || o.payment_status,
            status: o.status,
            created_at: o.createdAt || o.created_at,
          }));
          setOrders(mapped);
        }
      } catch {}
    };

    const timer = setInterval(refreshOrders, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleAdvance = async (order: OrderRow, next: OrderStatus) => {
    // Optimistic update dulu, biar terasa instan
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: next } : o))
    );

    try {
      await updateOrderStatus(supabase, order.id, next, 'Kasir', order.order_number);
    } catch (error) {
      console.error('Gagal update status:', error);
      // Rollback kalau gagal
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: order.status } : o))
      );
      alert('Gagal mengubah status pesanan. Coba lagi.');
    }
  };

  return (
    <div className="grid grid-cols-4 gap-4">
      {COLUMNS.map((col) => {
        const columnOrders = orders.filter((o) => o.status === col.key);
        return (
          <div key={col.key}>
            <div className="flex items-center gap-2 mb-3">
              <h2 className="font-headline text-sm font-semibold text-[#3d2b1f]">
                {col.label}
              </h2>
              <span className="bg-[#c79a4b] text-[#3d2b1f] text-[10px] font-bold px-2 py-0.5 rounded-full">
                {columnOrders.length}
              </span>
            </div>

            <div className="space-y-3">
              {columnOrders.map((order) => {
                const mins = elapsedMinutes(order.created_at);
                return (
                  <div
                    key={order.id}
                    className="bg-[#f0e4d3] rounded-xl p-3.5 border border-[#e0d3c0]"
                  >
                    <div className="flex justify-between items-start mb-1.5">
                      <div>
                        <p className="font-semibold text-xs text-[#3d2b1f]">
                          {order.order_number}
                        </p>
                        <p className="text-[11px] font-bold text-[#8c6222]">
                          a.n. {order.customer_name || 'Tamu'}
                        </p>
                      </div>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                          mins > 10
                            ? 'bg-red-100 text-red-700'
                            : 'bg-[#e0d3c0] text-[#3d2b1f]'
                        }`}
                      >
                        {mins} mnt
                      </span>
                    </div>

                    <p className="text-[10px] text-[#7a6a5b] mb-2">
                      {order.table_name} · {order.floor}
                    </p>

                    <ul className="text-[11px] text-[#3d2b1f] mb-2 space-y-0.5">
                      {order.items?.map((it, i) => (
                        <li key={i}>
                          {it.quantity}x {it.menuItem?.name}
                        </li>
                      ))}
                    </ul>

                    <span
                      className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full mb-2 ${
                        order.payment_status === 'paid'
                          ? 'bg-[#c79a4b]/30 text-[#3d2b1f]'
                          : 'border border-[#7a6a5b] text-[#7a6a5b]'
                      }`}
                    >
                      {order.payment_status === 'paid'
                        ? 'Lunas'
                        : 'Bayar di Kasir · Pending'}
                    </span>

                    {col.next && (
                      <button
                        onClick={() => handleAdvance(order, col.next!)}
                        className="w-full py-1.5 bg-[#3d2b1f] text-[#f7f1e8] text-[11px] font-semibold rounded-full"
                      >
                        Tandai Siap →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}