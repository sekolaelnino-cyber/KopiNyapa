import { jsPDF } from 'jspdf';

export interface ReceiptData {
  orderNumber: string;
  customerName?: string;
  tableOrLocation: string;
  orderType?: string;
  dateStr?: string;
  items: {
    name: string;
    specs?: string;
    qty?: number;
    price: number;
  }[];
  subtotal?: number;
  tax?: number;
  deliveryFee?: number;
  deliveryOption?: string;
  total: number;
  paymentMethod?: string;
  paymentStatus?: string;
  notes?: string;
}

export function generateReceiptPdf(data: ReceiptData) {
  // 80mm width standard receipt = 80mm x 200mm (or auto height)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [80, 220],
  });

  const pageWidth = 80;
  const margin = 5;
  const contentWidth = pageWidth - margin * 2;
  let y = 10;

  // Header
  doc.setFont('courier', 'bold');
  doc.setFontSize(14);
  doc.text('KOPI NYAPA', pageWidth / 2, y, { align: 'center' });
  y += 5;

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.text('Artisan Coffee & Calm Eatery', pageWidth / 2, y, { align: 'center' });
  y += 4;
  doc.text('Jl. Senyap Ketenangan No. 04', pageWidth / 2, y, { align: 'center' });
  y += 4;
  doc.text('Telp: (021) 555-7890 · IG: @kopinyapa', pageWidth / 2, y, { align: 'center' });
  y += 5;

  // Dashed divider
  doc.text('----------------------------------------', pageWidth / 2, y, { align: 'center' });
  y += 5;

  // Order meta
  doc.setFontSize(8);
  doc.text(`No. Order : ${data.orderNumber}`, margin, y);
  y += 4;
  doc.text(`Waktu     : ${data.dateStr || new Date().toLocaleString('id-ID')}`, margin, y);
  y += 4;
  doc.text(`Nama Tamu : ${data.customerName || 'Tamu Kedai'}`, margin, y);
  y += 4;
  doc.text(`Meja/Area : ${data.tableOrLocation || 'Meja Kedai'}`, margin, y);
  y += 4;
  if (data.orderType) {
    doc.text(`Tipe      : ${data.orderType}`, margin, y);
    y += 4;
  }
  if (data.deliveryOption) {
    doc.text(`Layanan   : ${data.deliveryOption}`, margin, y);
    y += 4;
  }

  // Dashed divider
  doc.text('----------------------------------------', pageWidth / 2, y, { align: 'center' });
  y += 5;

  // Table items
  doc.setFont('courier', 'bold');
  doc.text('ITEM', margin, y);
  doc.text('HARGA', pageWidth - margin, y, { align: 'right' });
  y += 4;
  doc.setFont('courier', 'normal');

  for (const item of data.items) {
    const itemName = item.qty ? `${item.qty}x ${item.name}` : item.name;
    const itemPrice = `Rp ${(item.price).toLocaleString('id-ID')}`;

    // Split text if too long
    const splitName = doc.splitTextToSize(itemName, contentWidth - 25);
    doc.text(splitName, margin, y);
    doc.text(itemPrice, pageWidth - margin, y, { align: 'right' });
    y += (splitName.length * 3.5);

    if (item.specs) {
      doc.setFontSize(7);
      const splitSpecs = doc.splitTextToSize(`* ${item.specs}`, contentWidth);
      doc.text(splitSpecs, margin + 2, y);
      y += (splitSpecs.length * 3);
      doc.setFontSize(8);
    }
  }

  y += 1;
  doc.text('----------------------------------------', pageWidth / 2, y, { align: 'center' });
  y += 5;

  // Calculations
  const subtotal = data.subtotal || Math.round(data.total / 1.1);
  const tax = data.tax !== undefined ? data.tax : Math.round(subtotal * 0.1);

  doc.text('Subtotal', margin, y);
  doc.text(`Rp ${subtotal.toLocaleString('id-ID')}`, pageWidth - margin, y, { align: 'right' });
  y += 4;

  doc.text('Pajak PB1 (10%)', margin, y);
  doc.text(`Rp ${tax.toLocaleString('id-ID')}`, pageWidth - margin, y, { align: 'right' });
  y += 4;

  if (data.deliveryFee !== undefined) {
    doc.text('Biaya Pengantaran', margin, y);
    const feeText = data.deliveryFee > 0 ? `Rp ${data.deliveryFee.toLocaleString('id-ID')}` : 'Gratis (Rp 0)';
    doc.text(feeText, pageWidth - margin, y, { align: 'right' });
    y += 4;
  }

  doc.setFont('courier', 'bold');
  doc.setFontSize(9);
  doc.text('TOTAL AKHIR', margin, y);
  doc.text(`Rp ${data.total.toLocaleString('id-ID')}`, pageWidth - margin, y, { align: 'right' });
  y += 5;

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.text('----------------------------------------', pageWidth / 2, y, { align: 'center' });
  y += 5;

  // Payment status
  const methodText = data.paymentMethod || 'Tunai / QRIS';
  const statusText = (data.paymentStatus || 'LUNAS').toUpperCase();
  doc.text(`Pembayaran: ${methodText}`, margin, y);
  y += 4;
  doc.text(`Status    : [ ${statusText} ]`, margin, y);
  y += 4;

  if (data.notes) {
    const splitNotes = doc.splitTextToSize(`Catatan: ${data.notes}`, contentWidth);
    doc.text(splitNotes, margin, y);
    y += (splitNotes.length * 3.5);
  }

  y += 3;
  doc.text('========================================', pageWidth / 2, y, { align: 'center' });
  y += 5;

  // Footer message
  doc.setFontSize(7.5);
  doc.text('Terima kasih atas kunjungan Anda.', pageWidth / 2, y, { align: 'center' });
  y += 4;
  doc.text('Nikmati setiap seduhan penuh ketenangan.', pageWidth / 2, y, { align: 'center' });
  y += 4;
  doc.text('www.kopinyapa.com', pageWidth / 2, y, { align: 'center' });

  // Save PDF
  const cleanOrderNum = (data.orderNumber || 'order').replace(/[^a-zA-Z0-9_-]/g, '');
  doc.save(`Struk_${cleanOrderNum}.pdf`);
}

export function printReceipt(data: ReceiptData) {
  if (typeof window === 'undefined') return;

  const printWindow = window.open('', '_blank', 'width=420,height=650');
  if (!printWindow) {
    window.print();
    return;
  }

  const cleanOrderNum = (data.orderNumber || 'order');
  const itemsHtml = data.items
    .map(
      (it) => `
    <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px; font-size:11px;">
      <div style="padding-right:8px;">
        <div style="font-weight:bold;">${it.qty ? `${it.qty}x ` : ''}${it.name}</div>
        ${it.specs ? `<div style="font-size:9.5px; color:#555; font-style:italic;">* ${it.specs}</div>` : ''}
      </div>
      <div style="font-family:monospace; font-weight:bold; white-space:nowrap;">Rp ${(it.price).toLocaleString('id-ID')}</div>
    </div>
  `
    )
    .join('');

  const subtotal = data.subtotal || Math.round(data.total / 1.1);
  const tax = data.tax !== undefined ? data.tax : Math.round(subtotal * 0.1);

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Struk ${cleanOrderNum} - Kopi Nyapa</title>
        <style>
          @page { size: 80mm auto; margin: 4mm; }
          * { box-sizing: border-box; }
          body {
            font-family: 'Courier New', Courier, monospace;
            font-size: 11px;
            color: #111;
            width: 72mm;
            margin: 0 auto;
            padding: 12px 0;
            line-height: 1.3;
          }
          .text-center { text-align: center; }
          .bold { font-weight: bold; }
          .divider { border-top: 1px dashed #333; margin: 8px 0; }
          .double-divider { border-top: 2px dashed #111; margin: 10px 0; }
          .row { display: flex; justify-content: space-between; margin-bottom: 3px; }
          @media print {
            body { width: 100%; margin: 0; padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="text-center bold" style="font-size:16px; letter-spacing:1px;">KOPI NYAPA</div>
        <div class="text-center" style="font-size:10px;">Artisan Coffee &amp; Calm Eatery</div>
        <div class="text-center" style="font-size:9px;">Jl. Senyap Ketenangan No. 04</div>
        <div class="text-center" style="font-size:9px;">Telp: (021) 555-7890 · IG: @kopinyapa</div>
        
        <div class="divider"></div>
        <div class="row"><span>No. Order :</span><span class="bold">${data.orderNumber}</span></div>
        <div class="row"><span>Waktu     :</span><span>${data.dateStr || new Date().toLocaleString('id-ID')}</span></div>
        <div class="row"><span>Nama Tamu :</span><span>${data.customerName || 'Tamu Kedai'}</span></div>
        <div class="row"><span>Meja/Area :</span><span>${data.tableOrLocation || 'Meja Kedai'}</span></div>
        ${data.orderType ? `<div class="row"><span>Tipe      :</span><span>${data.orderType}</span></div>` : ''}
        ${data.deliveryOption ? `<div class="row"><span>Layanan   :</span><span>${data.deliveryOption}</span></div>` : ''}

        <div class="divider"></div>
        <div class="row bold"><span>ITEM</span><span>HARGA</span></div>
        <div style="margin-top:4px;">${itemsHtml}</div>

        <div class="divider"></div>
        <div class="row"><span>Subtotal</span><span style="font-family:monospace;">Rp ${subtotal.toLocaleString('id-ID')}</span></div>
        <div class="row"><span>Pajak PB1 (10%)</span><span style="font-family:monospace;">Rp ${tax.toLocaleString('id-ID')}</span></div>
        ${
          data.deliveryFee !== undefined
            ? `<div class="row"><span>Biaya Pengantaran</span><span style="font-family:monospace;">${
                data.deliveryFee > 0 ? `Rp ${data.deliveryFee.toLocaleString('id-ID')}` : 'Gratis'
              }</span></div>`
            : ''
        }
        
        <div class="divider"></div>
        <div class="row bold" style="font-size:13px;"><span>TOTAL AKHIR</span><span style="font-family:monospace;">Rp ${data.total.toLocaleString('id-ID')}</span></div>
        <div class="divider"></div>

        <div class="row"><span>Pembayaran:</span><span>${data.paymentMethod || 'Tunai / QRIS'}</span></div>
        <div class="row"><span>Status    :</span><span class="bold">[ ${(data.paymentStatus || 'LUNAS').toUpperCase()} ]</span></div>
        ${data.notes ? `<div style="margin-top:5px; font-size:10px; font-style:italic;">Catatan: ${data.notes}</div>` : ''}

        <div class="double-divider"></div>
        <div class="text-center" style="font-size:9.5px; padding-top:4px;">
          Terima kasih atas kunjungan Anda.<br/>
          Nikmati setiap seduhan penuh ketenangan.<br/>
          <strong>www.kopinyapa.com</strong>
        </div>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 300);
}
