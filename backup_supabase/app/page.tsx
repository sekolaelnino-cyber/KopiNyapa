import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { getMenuItems, getTables, getOrders } from '@/lib/queries';
import { getSessionId } from '@/lib/session';
import { OrderApp } from '@/components/OrderApp';

export default async function Home() {
  const supabase = await createClient();
  const sessionId = await getSessionId();
  const cookieStore = await cookies();
  const unavailCookie = cookieStore.get('senyap_kopi_unavailable_items')?.value;
  const cookieString = unavailCookie ? `senyap_kopi_unavailable_items=${unavailCookie}` : undefined;

  const [menuItems, tables, orders] = await Promise.all([
    getMenuItems(supabase, cookieString),
    getTables(supabase),
    getOrders(supabase, sessionId),
  ]);

  return (
    <OrderApp
      sessionId={sessionId}
      menuItems={menuItems}
      tables={tables}
      initialOrders={orders}
      initialTableId={tables[0]?.id ?? ''}
    />
  );
}