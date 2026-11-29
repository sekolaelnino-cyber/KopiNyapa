import { createClient } from '@/lib/supabase/server';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export default async function AdminDashboardPage() {
  let pendapatanHariIni = 0;
  let totalPesananHariIni = 0;
  let mejaAktif = 0;
  let totalMeja = 18;

  try {
    if (process.env.DATABASE_PROVIDER === 'mysql') {
      const { query } = await import('@/lib/mysql/db');
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [todayOrders, allTables, activeOrders] = await Promise.all([
        query<any[]>(
          'SELECT total, status FROM orders WHERE created_at >= ?',
          [today]
        ),
        query<any[]>('SELECT id FROM tables'),
        query<any[]>(
          'SELECT DISTINCT table_id FROM orders WHERE status IN ("received", "preparing", "ready")'
        ),
      ]);

      if (todayOrders) {
        pendapatanHariIni = todayOrders
          .filter((o) => o.status === 'completed')
          .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
        totalPesananHariIni = todayOrders.length;
      }
      if (allTables && allTables.length > 0) {
        totalMeja = allTables.length;
      }
      if (activeOrders && activeOrders.length > 0) {
        mejaAktif = activeOrders.length;
      }
    } else {
      const supabase = await createClient();

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data: todayOrders } = await supabase
        .from('orders')
        .select('total, status, created_at')
        .gte('created_at', today.toISOString());

      const { data: allTables } = await supabase.from('tables').select('id');

      const { data: activeOrders } = await supabase
        .from('orders')
        .select('table_id')
        .in('status', ['received', 'preparing', 'ready']);

      if (todayOrders) {
        pendapatanHariIni = todayOrders
          .filter((o) => o.status === 'completed')
          .reduce((sum, o) => sum + (o.total ?? 0), 0);
        totalPesananHariIni = todayOrders.length;
      }

      if (allTables && allTables.length > 0) {
        totalMeja = allTables.length;
      }

      if (activeOrders && activeOrders.length > 0) {
        const activeCount = new Set(activeOrders.map((o) => o.table_id)).size;
        mejaAktif = activeCount;
      }
    }
  } catch {
    // Default to clean 0 state
  }

  return (
    <AdminDashboardClient
      initialPendapatan={pendapatanHariIni}
      initialTotalPesanan={totalPesananHariIni}
      initialMejaAktif={mejaAktif}
      initialTotalMeja={totalMeja}
    />
  );
}