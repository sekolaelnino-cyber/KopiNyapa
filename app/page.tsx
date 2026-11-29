import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { getMenuItems, getTables, getOrders } from '@/lib/queries';
import { getSessionId } from '@/lib/session';
import { OrderApp } from '@/components/OrderApp';

export default async function Home(props: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  let supabase = undefined;
  if (process.env.DATABASE_PROVIDER !== 'mysql') {
    try {
      supabase = await createClient();
    } catch {}
  }
  const sessionId = await getSessionId();
  const cookieStore = await cookies();
  const unavailCookie = cookieStore.get('senyap_kopi_unavailable_items')?.value;
  const cookieString = unavailCookie ? `senyap_kopi_unavailable_items=${unavailCookie}` : undefined;

  const resolvedParams = props.searchParams ? await props.searchParams : {};
  const tableParamRaw = resolvedParams?.meja || resolvedParams?.table;
  const tableQuery = Array.isArray(tableParamRaw) ? tableParamRaw[0] : tableParamRaw;

  const [menuItems, tables, orders] = await Promise.all([
    getMenuItems(supabase, cookieString),
    getTables(supabase),
    getOrders(supabase, sessionId),
  ]);

  let initialTableId = '';
  let hasValidTable = false;
  if (tableQuery) {
    const q = String(tableQuery).trim().toLowerCase();
    const qNum = q.replace(/\D/g, '');
    let matchedTable = tables.find((t) => {
      const tid = t.id.toLowerCase();
      const tname = t.name.toLowerCase();
      const num = tname.replace(/\D/g, '');
      return (
        tid === q ||
        tid === `table-${q}` ||
        tid === `mb-${q}` ||
        tid === `ma-${q}` ||
        tid === `sb-${q}` ||
        tname === q ||
        tname === `meja ${q}` ||
        tname === `meja bawah ${q}` ||
        tname === `mezanin atas ${q}` ||
        (qNum !== '' && num === qNum)
      );
    });

    if (!matchedTable) {
      const isUpper = q.includes('ma') || q.includes('atas') || Number(qNum) >= 20;
      const isBar = q.includes('sb') || q.includes('bar');
      const dispNum = qNum ? qNum.padStart(2, '0') : q.toUpperCase();
      matchedTable = {
        id: q.startsWith('mb-') || q.startsWith('ma-') || q.startsWith('sb-') ? q : `mb-${dispNum}`,
        name: isBar ? `Slow Bar ${dispNum}` : isUpper ? `Mezanin Atas ${dispNum}` : `Meja Bawah ${dispNum}`,
        floor: isBar ? 'Slow Bar' : isUpper ? 'Lantai 2' : 'Lantai 1',
        area: isBar ? 'Slow Bar Seduh Langsung' : isUpper ? 'Lantai 2 · Mezanin' : 'Lantai 1 · Area Meja',
        capacity: 4,
        status: 'occupied',
      };
      tables.unshift(matchedTable);
    }

    initialTableId = matchedTable.id;
    hasValidTable = true;
  }

  // Isolasi sesi keamanan: Hanya teruskan pesanan jika scan QR meja valid dan pesanan masih aktif
  const validOrders = hasValidTable
    ? orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled')
    : [];

  return (
    <OrderApp
      sessionId={sessionId}
      menuItems={menuItems}
      tables={tables}
      initialOrders={validOrders}
      initialTableId={initialTableId}
      hasValidTable={hasValidTable}
    />
  );
}