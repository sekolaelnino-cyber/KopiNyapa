import { NextRequest, NextResponse } from 'next/server';
import { getSnapClient } from '@/lib/midtrans';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, orderNumber, grossAmount, items, customerName, tableName } = body;

    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey || serverKey.includes('your_server_key_here')) {
      return NextResponse.json(
        {
          error:
            'Kunci MIDTRANS_SERVER_KEY belum dikonfigurasi di .env.local. Silakan masukkan Server Key dari Dashboard Midtrans Anda.',
        },
        { status: 400 }
      );
    }

    if (!grossAmount || grossAmount <= 0) {
      return NextResponse.json(
        { error: 'Nominal pembayaran (grossAmount) tidak valid.' },
        { status: 400 }
      );
    }

    const snap = getSnapClient();

    // Pastikan order_id unik untuk Midtrans (maksimal 50 karakter)
    const midtransOrderId = orderNumber
      ? `${orderNumber.replace(/[^a-zA-Z0-9_-]/g, '')}-${Date.now().toString().slice(-4)}`
      : `SK-${Date.now()}`;

    // Midtrans mewajibkan total harga di item_details sama persis dengan gross_amount
    let itemDetails: any[] = [];
    if (Array.isArray(items) && items.length > 0) {
      let itemsTotal = 0;
      const formatted = items.map((it: any, idx: number) => {
        const itemPrice = Math.round(it.price || 0);
        const itemQty = Math.max(1, Math.round(it.quantity || 1));
        itemsTotal += itemPrice * itemQty;
        return {
          id: (it.id || `ITEM-${idx + 1}`).toString().slice(0, 50),
          price: itemPrice,
          quantity: itemQty,
          name: (it.name || 'Menu Kopi Nyapa').slice(0, 50),
        };
      });

      const diff = grossAmount - itemsTotal;
      if (diff === 0) {
        itemDetails = formatted;
      } else if (diff > 0) {
        // Tambahkan line item untuk PB1 / Service Charge
        itemDetails = [
          ...formatted,
          {
            id: 'TAX-SVC',
            price: diff,
            quantity: 1,
            name: 'Pajak & Biaya Layanan',
          },
        ];
      } else {
        // Ada diskon yang mengurangi total
        itemDetails = [
          ...formatted,
          {
            id: 'DISCOUNT',
            price: diff,
            quantity: 1,
            name: 'Diskon Promosi',
          },
        ];
      }
    } else {
      itemDetails = [
        {
          id: 'ORDER-TOTAL',
          price: Math.round(grossAmount),
          quantity: 1,
          name: `Pesanan ${tableName || 'Kedai'} (${orderNumber || midtransOrderId})`.slice(0, 50),
        },
      ];
    }

    const parameter = {
      transaction_details: {
        order_id: midtransOrderId,
        gross_amount: Math.round(grossAmount),
      },
      item_details: itemDetails,
      customer_details: {
        first_name: (customerName || 'Tamu Kedai').slice(0, 20),
        notes: tableName ? `Santap di ${tableName}` : undefined,
      },
      // Opsional: atur metode pembayaran yang aktif di Snap
      enabled_payments: [
        'gopay',
        'shopeepay',
        'other_qris',
        'bca_va',
        'bni_va',
        'bri_va',
        'mandiri_clickpay',
        'credit_card',
      ],
      credit_card: {
        secure: true,
      },
    };

    const transaction = await snap.createTransaction(parameter);

    return NextResponse.json({
      token: transaction.token,
      redirect_url: transaction.redirect_url,
      orderId: midtransOrderId,
    });
  } catch (error: any) {
    console.error('Midtrans createTransaction error:', error);
    return NextResponse.json(
      {
        error: error.message || 'Gagal membuat sesi pembayaran Midtrans Snap.',
      },
      { status: 500 }
    );
  }
}
