import { NextResponse, type NextRequest } from 'next/server';
import {
  getMenuItemsMysql,
  createMenuItemMysql,
  updateMenuItemMysql,
  deleteMenuItemMysql,
} from '@/lib/mysql/queries';
import { verifyStaffAuthFromRequest } from '@/lib/auth-session';

export async function GET() {
  try {
    const items = await getMenuItemsMysql();
    return NextResponse.json({ success: true, data: items });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const staff = await verifyStaffAuthFromRequest(req);
    if (!staff) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak: Hanya staf terautentikasi yang dapat menambah menu' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const created = await createMenuItemMysql(body);
    return NextResponse.json({ success: true, data: created });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const staff = await verifyStaffAuthFromRequest(req);
    if (!staff) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak: Hanya staf terautentikasi yang dapat mengubah menu' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: 'ID menu harus disertakan' }, { status: 400 });
    }
    const updated = await updateMenuItemMysql(id, updates);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const staff = await verifyStaffAuthFromRequest(req);
    if (!staff) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak: Hanya staf terautentikasi yang dapat menghapus menu' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'ID menu harus disertakan' }, { status: 400 });
    }
    await deleteMenuItemMysql(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
