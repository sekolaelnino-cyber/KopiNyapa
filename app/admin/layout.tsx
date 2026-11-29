import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getStaffSession } from '@/lib/auth-session';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  let staffName = '';
  let staffRole = '';

  if (process.env.DATABASE_PROVIDER === 'mysql') {
    const session = await getStaffSession();
    if (!session) {
      redirect('/staff/login?redirect=/admin');
    }
    staffName = session.name || 'Admin Kopi Nyapa';
    staffRole = session.role || 'Administrator';
  } else {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        redirect('/staff/login?redirect=/admin');
      }

      const { data: staff } = await supabase
        .from('staff')
        .select('name, role')
        .eq('id', user.id)
        .maybeSingle();

      if (!staff) {
        redirect('/staff/login?redirect=/admin');
      }

      staffName = staff.name || 'Staff Kopi Nyapa';
      staffRole = staff.role || 'Staff';
    } catch {
      redirect('/staff/login?redirect=/admin');
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex">
      {/* Fixed/Sticky Left Sidebar */}
      <AdminSidebar staffName={staffName} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <AdminHeader staffName={staffName} staffRole={staffRole} />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
