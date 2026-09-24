import type { ReactNode } from 'react';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { KasirSidebar } from '@/components/admin/KasirSidebar';

export default async function KasirLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/staff/login');

  const { data: staff } = await supabase
    .from('staff')
    .select('name, role')
    .eq('id', user.id)
    .maybeSingle();

  if (!staff) redirect('/staff/login');

  return (
    <div className="min-h-screen bg-[#f7f1e8] flex">
      <KasirSidebar staffName={staff.name} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}