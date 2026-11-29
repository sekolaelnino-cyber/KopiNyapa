import { NextResponse, type NextRequest } from 'next/server';
import { getTablesMysql, updateTableStatusMysql } from '@/lib/mysql/queries';
import { verifyStaffAuthFromRequest } from '@/lib/auth-session';

export async function GET() {
  try {
    const tables = await getTablesMysql();
    return NextResponse.json({ success: true, data: tables });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const staff = await verifyStaffAuthFromRequest(req);
    if (!staff) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak: Hanya staf terautentikasi yang dapat mengubah status meja' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { id, status } = body;
    if (!id || !status) {
      return NextResponse.json({ success: false, error: 'ID dan status meja harus disertakan' }, { status: 400 });
    }
    await updateTableStatusMysql(id, status);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
