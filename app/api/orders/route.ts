import { NextResponse, type NextRequest } from 'next/server';
import {
  getAllOrdersMysql,
  getOrdersMysql,
  createOrderMysql,
  updateOrderStatusMysql,
  updateOrderPaymentMysql,
  clearAllOrdersMysql,
} from '@/lib/mysql/queries';
import { verifyStaffAuthFromRequest } from '@/lib/auth-session';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');

    // Jika sessionId disertakan, ini pelanggan yang mengecek pesanannya sendiri
    if (sessionId) {
      const orders = await getOrdersMysql(sessionId);
      return NextResponse.json({ success: true, data: orders });
    }

    // Jika meminta SELURUH data pesanan (dashboard admin/kasir), wajib staf terautentikasi
    const staff = await verifyStaffAuthFromRequest(req);
    if (!staff) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak: Memerlukan session staf yang valid untuk melihat seluruh pesanan' },
        { status: 401 }
      );
    }

    const orders = await getAllOrdersMysql();
    return NextResponse.json({ success: true, data: orders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, tableId, order } = body;
    if (!order) {
      return NextResponse.json({ success: false, error: 'Data pesanan harus disertakan' }, { status: 400 });
    }
    const created = await createOrderMysql(sessionId || 'walkin', tableId || 'mb-01', order);
    return NextResponse.json({ success: true, data: created });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    // Wajib autentikasi staf untuk mengubah status pesanan & pembayaran
    const staff = await verifyStaffAuthFromRequest(req);
    if (!staff) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak: Hanya staf terautentikasi yang dapat mengubah pesanan' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { orderId, status, baristaName, paymentStatus, paymentMethod, orderNumber } = body;

    if (!orderId && !orderNumber) {
      return NextResponse.json({ success: false, error: 'ID pesanan harus disertakan' }, { status: 400 });
    }

    const targetId = orderId || orderNumber;

    if (status !== undefined) {
      await updateOrderStatusMysql(targetId, status, baristaName || staff.name, orderNumber);
    }

    if (paymentStatus !== undefined) {
      await updateOrderPaymentMysql(targetId, paymentStatus, paymentMethod, orderNumber);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    // Wajib autentikasi staf untuk menghapus / reset seluruh pesanan
    const staff = await verifyStaffAuthFromRequest(req);
    if (!staff) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak: Hanya staf terautentikasi yang dapat menghapus pesanan' },
        { status: 401 }
      );
    }

    await clearAllOrdersMysql();
    return NextResponse.json({ success: true, message: 'Seluruh pesanan berhasil dibersihkan' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
