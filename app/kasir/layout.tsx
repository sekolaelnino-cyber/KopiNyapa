import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getStaffSession } from '@/lib/auth-session';
import { KasirSidebar } from '@/components/admin/KasirSidebar';

export default async function KasirLayout({ children }: { children: ReactNode }) {
  let staffName = '';

  if (process.env.DATABASE_PROVIDER === 'mysql') {
    const session = await getStaffSession();
    if (!session) {
      redirect('/staff/login?redirect=/kasir');
    }
    staffName = session.name || 'Kasir Kopi Nyapa';
  } else {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        redirect('/staff/login?redirect=/kasir');
      }

      const { data: staff } = await supabase
        .from('staff')
        .select('name, role')
        .eq('id', user.id)
        .maybeSingle();

      if (!staff) {
        redirect('/staff/login?redirect=/kasir');
      }

      staffName = staff.name || 'Kasir Kopi Nyapa';
    } catch {
      redirect('/staff/login?redirect=/kasir');
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f1e8] flex">
      <KasirSidebar staffName={staffName} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
