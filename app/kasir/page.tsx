import { createClient } from '@/lib/supabase/server';
import { KasirOrderBoard } from '@/components/admin/KasirOrderBoard';

export default async function KasirPage() {
  let orders: any[] = [];
  if (process.env.DATABASE_PROVIDER === 'mysql') {
    try {
      const { getAllOrdersMysql } = await import('@/lib/mysql/queries');
      orders = await getAllOrdersMysql();
    } catch {}
  } else {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('orders')
        .select('*')
        .in('status', ['received', 'preparing', 'ready', 'completed'])
        .order('created_at', { ascending: false });
      if (data) orders = data;
    } catch {}
  }

  return (
    <div className="p-8">
      <h1 className="font-headline text-2xl font-semibold text-[#3d2b1f] mb-1">
        Antrean Pesanan Langsung
      </h1>
      <p className="text-sm text-[#7a6a5b] mb-6">
        Pantau ritme seduhan, perputaran meja, dan penyajian hidangan secara
        teratur.
      </p>

      <KasirOrderBoard initialOrders={orders ?? []} />
    </div>
  );
}