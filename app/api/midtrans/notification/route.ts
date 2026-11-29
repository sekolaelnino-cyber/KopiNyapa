import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyMidtransSignature } from '@/lib/midtrans';

export async function POST(req: NextRequest) {
  try {
    const notification = await req.json();

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
      payment_type,
    } = notification;

    if (!order_id || !signature_key) {
      return NextResponse.json({ error: 'Payload tidak lengkap.' }, { status: 400 });
    }

    // 1. Verifikasi Signature Key Midtrans untuk keamanan
    const isValid = verifyMidtransSignature(order_id, status_code, gross_amount, signature_key);
    if (!isValid) {
      console.warn('Midtrans Webhook: Invalid signature for order:', order_id);
      return NextResponse.json({ error: 'Invalid signature key.' }, { status: 403 });
    }

    // 2. Ekstrak nomor pesanan (order_number)
    // Contoh format order_id: "SK-8433-1234" -> nomor pesanan "SK-8433"
    const orderNumMatch = order_id.match(/SK-\d+/i);
    const candidateOrderNum = orderNumMatch ? orderNumMatch[0].toUpperCase() : order_id;

    // 3. Tentukan status pembayaran dari Midtrans
    let isPaid = false;
    let isCancelled = false;

    if (transaction_status === 'capture') {
      if (fraud_status === 'accept') {
        isPaid = true;
      }
    } else if (transaction_status === 'settlement') {
      isPaid = true;
    } else if (
      transaction_status === 'cancel' ||
      transaction_status === 'deny' ||
      transaction_status === 'expire'
    ) {
      isCancelled = true;
    }

    // 4. Perbarui status order (MySQL atau Supabase)
    const isMysql = process.env.DATABASE_PROVIDER === 'mysql';

    if (isMysql) {
      try {
        const { updateOrderPaymentMysql, updateOrderStatusMysql } = await import('@/lib/mysql/queries');
        if (isPaid) {
          await updateOrderPaymentMysql(candidateOrderNum, 'paid', 'online');
          console.log(`[Midtrans Webhook - MySQL] Pesanan ${candidateOrderNum} berhasil diverifikasi LUNAS.`);
        } else if (isCancelled) {
          await updateOrderStatusMysql(candidateOrderNum, 'cancelled');
          console.log(`[Midtrans Webhook - MySQL] Pesanan ${candidateOrderNum} dibatalkan.`);
        }
      } catch (mysqlErr) {
        console.warn('[Midtrans Webhook - MySQL Notice]:', mysqlErr);
      }
    } else {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseAnonKey) {
        const supabase = createClient(supabaseUrl, supabaseAnonKey);

        if (isPaid) {
          // Cari order berdasarkan order_number (#SK-XXXX atau SK-XXXX)
          const { data: matchedOrders } = await supabase
            .from('orders')
            .select('id, order_number, status, payment_status')
            .or(`order_number.eq.${candidateOrderNum},order_number.eq.#${candidateOrderNum}`)
            .limit(1);

          if (matchedOrders && matchedOrders.length > 0) {
            const target = matchedOrders[0];
            await supabase
              .from('orders')
              .update({
                payment_status: 'paid',
                payment_method: 'online',
                status: target.status === 'received' ? 'received' : target.status,
              })
              .eq('id', target.id);

            console.log(`[Midtrans Webhook - Supabase] Pesanan ${target.order_number} berhasil diverifikasi LUNAS (${payment_type || 'online'}).`);
          }
        } else if (isCancelled) {
          const { data: matchedOrders } = await supabase
            .from('orders')
            .select('id, order_number, payment_status')
            .or(`order_number.eq.${candidateOrderNum},order_number.eq.#${candidateOrderNum}`)
            .limit(1);

          if (matchedOrders && matchedOrders.length > 0 && matchedOrders[0].payment_status !== 'paid') {
            await supabase
              .from('orders')
              .update({
                payment_status: 'pending',
                status: 'cancelled',
              })
              .eq('id', matchedOrders[0].id);

            console.log(`[Midtrans Webhook - Supabase] Pesanan ${candidateOrderNum} kadaluarsa / dibatalkan.`);
          }
        }
      }
    }

    // Midtrans mengharapkan respons HTTP 200 OK
    return NextResponse.json({ status: 'OK', message: 'Notification handled successfully' });
  } catch (err: any) {
    console.error('Midtrans Webhook error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal server error processing notification' },
      { status: 500 }
    );
  }
}
