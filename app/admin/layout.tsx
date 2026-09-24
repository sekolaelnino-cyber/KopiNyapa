import type { ReactNode } from 'react';
import { createClient } from '@/lib/supabase/server';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  let staffName = 'Barista Arya';
  let staffRole = 'Head Bar & Kasir';

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: staff } = await supabase
        .from('staff')
        .select('name, role')
        .eq('id', user.id)
        .maybeSingle();

      if (staff?.name) {
        staffName = staff.name;
        staffRole = staff.role || 'Barista & Staff';
      }
    }
  } catch {
    // Graceful fallback to default Barista Arya in demo/dev mode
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