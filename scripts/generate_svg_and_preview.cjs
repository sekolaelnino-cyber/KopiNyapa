const fs = require('fs');
const path = require('path');

// 1. ERD SVG (MONOKROM HITAM PUTIH AKADEMIS)
function generateErdSvg() {
  const width = 1600;
  const height = 920;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background-color:#ffffff; font-family:'Segoe UI', Helvetica, Arial, sans-serif;">
  <defs>
    <!-- Arrow Markers (Hitam Pekat) -->
    <marker id="crow-many" markerWidth="14" markerHeight="14" refX="10" refY="7" orient="auto">
      <path d="M 0 2 L 10 7 L 0 12 M 10 2 L 10 12" fill="none" stroke="#000000" stroke-width="1.8" />
    </marker>
    <marker id="mand-one" markerWidth="14" markerHeight="14" refX="4" refY="7" orient="auto">
      <path d="M 4 2 L 4 12 M 8 2 L 8 12" fill="none" stroke="#000000" stroke-width="1.8" />
    </marker>
    <marker id="zero-one" markerWidth="14" markerHeight="14" refX="4" refY="7" orient="auto">
      <circle cx="4" cy="7" r="3.5" fill="#ffffff" stroke="#000000" stroke-width="1.8" />
      <path d="M 9 2 L 9 12" fill="none" stroke="#000000" stroke-width="1.8" />
    </marker>
  </defs>

  <!-- Title Banner (Hitam Putih) -->
  <g transform="translate(50, 20)">
    <rect width="720" height="70" rx="0" fill="#ffffff" stroke="#000000" stroke-width="1.8" />
    <text x="20" y="32" font-size="16" font-weight="bold" fill="#000000">ENTITY RELATIONSHIP DIAGRAM (ERD) — KOPI NYA'PA</text>
    <text x="20" y="52" font-size="12" fill="#333333">Model Relasional Crow's Foot Notation (Normalisasi Bentuk Ketiga / 3NF)</text>
    <text x="20" y="66" font-size="10" font-style="italic" fill="#555555">SMK Negeri 4 Malang — Program Keahlian Rekayasa Perangkat Lunak (RPL)</text>
  </g>

  <!-- Legend Box (Hitam Putih) -->
  <g transform="translate(1180, 20)">
    <rect width="370" height="80" rx="0" fill="#ffffff" stroke="#000000" stroke-width="1.8" />
    <text x="16" y="24" font-size="12" font-weight="bold" fill="#000000">LEGENDA NOTASI CROW'S FOOT (HITAM PUTIH):</text>
    <text x="16" y="42" font-size="11" fill="#000000"><tspan font-weight="bold">||</tspan> : Mandatory One (1)   |   <tspan font-weight="bold">|{</tspan> : One to Many (1..N)</text>
    <text x="16" y="58" font-size="11" fill="#000000"><tspan font-weight="bold">O|</tspan> : Zero or One (0..1)  |   <tspan font-weight="bold">O{</tspan> : Zero to Many (0..N)</text>
    <text x="16" y="73" font-size="11" fill="#000000"><tspan font-weight="bold">[PK]</tspan> Primary Key  |  <tspan font-weight="bold">[FK]</tspan> Foreign Key  |  <tspan font-weight="bold">[UK]</tspan> Unique</text>
  </g>
`;

  const entities = [
    {
      id: 'tables',
      name: 'TABLES (Meja Kedai)',
      x: 50,
      y: 120,
      width: 290,
      height: 236,
      attrs: [
        { name: 'id', type: 'VARCHAR(50)', tag: 'PK' },
        { name: 'table_number', type: 'VARCHAR(20)', tag: 'NN' },
        { name: 'floor', type: 'VARCHAR(50)', tag: 'NN' },
        { name: 'area', type: 'VARCHAR(100)', tag: '' },
        { name: 'capacity', type: 'INT', tag: 'NN' },
        { name: 'qr_code_url', type: 'VARCHAR(255)', tag: 'NN' },
        { name: 'status', type: 'ENUM', tag: 'NN' },
        { name: 'created_at', type: 'TIMESTAMP', tag: 'NN' }
      ]
    },
    {
      id: 'orders',
      name: 'ORDERS (Transaksi Pesanan)',
      x: 440,
      y: 120,
      width: 320,
      height: 452,
      attrs: [
        { name: 'id', type: 'VARCHAR(100)', tag: 'PK' },
        { name: 'order_number', type: 'VARCHAR(50)', tag: 'UK' },
        { name: 'session_id', type: 'VARCHAR(100)', tag: 'NN' },
        { name: 'table_id', type: 'VARCHAR(50)', tag: 'FK' },
        { name: 'promo_id', type: 'VARCHAR(50)', tag: 'FK' },
        { name: 'staff_id', type: 'VARCHAR(50)', tag: 'FK' },
        { name: 'customer_name', type: 'VARCHAR(100)', tag: 'NN' },
        { name: 'subtotal', type: 'INT', tag: 'NN' },
        { name: 'discount', type: 'INT', tag: 'NN' },
        { name: 'tax', type: 'INT', tag: 'NN' },
        { name: 'total_amount', type: 'INT', tag: 'NN' },
        { name: 'payment_method', type: 'ENUM', tag: 'NN' },
        { name: 'payment_status', type: 'ENUM', tag: 'NN' },
        { name: 'status', type: 'ENUM', tag: 'NN' },
        { name: 'notes', type: 'TEXT', tag: '' },
        { name: 'created_at', type: 'TIMESTAMP', tag: 'NN' },
        { name: 'completed_at', type: 'TIMESTAMP', tag: '' }
      ]
    },
    {
      id: 'order_items',
      name: 'ORDER_ITEMS (Detail Pesanan / 3NF)',
      x: 860,
      y: 120,
      width: 300,
      height: 308,
      attrs: [
        { name: 'id', type: 'VARCHAR(100)', tag: 'PK' },
        { name: 'order_id', type: 'VARCHAR(100)', tag: 'FK' },
        { name: 'menu_item_id', type: 'VARCHAR(50)', tag: 'FK' },
        { name: 'quantity', type: 'INT', tag: 'NN' },
        { name: 'unit_price', type: 'INT', tag: 'NN' },
        { name: 'item_total', type: 'INT', tag: 'NN' },
        { name: 'size', type: 'VARCHAR(50)', tag: '' },
        { name: 'sugar_level', type: 'VARCHAR(50)', tag: '' },
        { name: 'ice_level', type: 'VARCHAR(50)', tag: '' },
        { name: 'milk_type', type: 'VARCHAR(50)', tag: '' },
        { name: 'special_notes', type: 'TEXT', tag: '' }
      ]
    },
    {
      id: 'menu_items',
      name: 'MENU_ITEMS (Katalog Hidangan)',
      x: 1250,
      y: 120,
      width: 300,
      height: 284,
      attrs: [
        { name: 'id', type: 'VARCHAR(50)', tag: 'PK' },
        { name: 'category_id', type: 'VARCHAR(50)', tag: 'FK' },
        { name: 'name', type: 'VARCHAR(255)', tag: 'NN' },
        { name: 'price', type: 'INT', tag: 'NN' },
        { name: 'image_url', type: 'VARCHAR(255)', tag: '' },
        { name: 'description', type: 'TEXT', tag: '' },
        { name: 'temperature', type: 'ENUM', tag: '' },
        { name: 'is_best_seller', type: 'BOOLEAN', tag: 'NN' },
        { name: 'is_available', type: 'BOOLEAN', tag: 'NN' },
        { name: 'created_at', type: 'TIMESTAMP', tag: 'NN' }
      ]
    },
    {
      id: 'categories',
      name: 'CATEGORIES (Kategori Menu)',
      x: 1250,
      y: 470,
      width: 300,
      height: 164,
      attrs: [
        { name: 'id', type: 'VARCHAR(50)', tag: 'PK' },
        { name: 'name', type: 'VARCHAR(100)', tag: 'NN' },
        { name: 'description', type: 'TEXT', tag: '' },
        { name: 'display_order', type: 'INT', tag: 'NN' },
        { name: 'created_at', type: 'TIMESTAMP', tag: 'NN' }
      ]
    },
    {
      id: 'staff',
      name: 'STAFF (Pengguna Internal / Hak Akses)',
      x: 440,
      y: 630,
      width: 320,
      height: 212,
      attrs: [
        { name: 'id', type: 'VARCHAR(50)', tag: 'PK' },
        { name: 'name', type: 'VARCHAR(255)', tag: 'NN' },
        { name: 'email', type: 'VARCHAR(255)', tag: 'UK' },
        { name: 'password_hash', type: 'VARCHAR(255)', tag: 'NN' },
        { name: 'role', type: 'ENUM', tag: 'NN' },
        { name: 'phone', type: 'VARCHAR(20)', tag: '' },
        { name: 'created_at', type: 'TIMESTAMP', tag: 'NN' }
      ]
    },
    {
      id: 'promos',
      name: 'PROMOS (Voucher Diskon Kedai)',
      x: 50,
      y: 430,
      width: 290,
      height: 212,
      attrs: [
        { name: 'id', type: 'VARCHAR(50)', tag: 'PK' },
        { name: 'code', type: 'VARCHAR(50)', tag: 'UK' },
        { name: 'discount_type', type: 'ENUM', tag: 'NN' },
        { name: 'discount_amount', type: 'INT', tag: 'NN' },
        { name: 'min_order', type: 'INT', tag: 'NN' },
        { name: 'is_active', type: 'BOOLEAN', tag: 'NN' },
        { name: 'valid_until', type: 'TIMESTAMP', tag: '' }
      ]
    },
    {
      id: 'chat',
      name: 'CHAT_MESSAGES (Tanya Barista Live)',
      x: 860,
      y: 500,
      width: 300,
      height: 164,
      attrs: [
        { name: 'id', type: 'VARCHAR(100)', tag: 'PK' },
        { name: 'order_id', type: 'VARCHAR(100)', tag: 'FK' },
        { name: 'sender', type: 'ENUM', tag: 'NN' },
        { name: 'message', type: 'TEXT', tag: 'NN' },
        { name: 'sent_at', type: 'TIMESTAMP', tag: 'NN' }
      ]
    }
  ];

  // Draw Relationships (Hitam Tegas)
  const rels = [
    { from: [340, 220], to: [440, 220], label: 'ditempati oleh (1 : 0..N)', labelPos: [390, 210] },
    { from: [760, 220], to: [860, 220], label: 'memiliki rincian (1 : 1..N)', labelPos: [810, 210] },
    { from: [1250, 220], to: [1160, 220], label: 'dipesan pada (1 : 0..N)', labelPos: [1205, 210] },
    { from: [1400, 470], to: [1400, 404], label: 'mengelompokkan (1 : 0..N)', labelPos: [1400, 437] },
    { from: [600, 630], to: [600, 572], label: 'diproses barista (0..1 : 0..N)', labelPos: [600, 601] },
    { from: [340, 520], to: [440, 360], label: 'diterapkan pada (0..1 : 0..N)', labelPos: [390, 430] },
    { from: [760, 450], to: [860, 550], label: 'memiliki obrolan (1 : 0..N)', labelPos: [810, 490] }
  ];

  for (const r of rels) {
    svg += `  <g>
    <path d="M ${r.from[0]} ${r.from[1]} L ${r.to[0]} ${r.to[1]}" stroke="#000000" stroke-width="1.8" fill="none" marker-start="url(#mand-one)" marker-end="url(#crow-many)" />
    <rect x="${r.labelPos[0] - 80}" y="${r.labelPos[1] - 10}" width="160" height="20" rx="0" fill="#ffffff" stroke="#000000" stroke-width="1" />
    <text x="${r.labelPos[0]}" y="${r.labelPos[1] + 4}" font-size="10" font-weight="bold" fill="#000000" text-anchor="middle">${r.label}</text>
  </g>\n`;
  }

  // Draw Entities
  for (const ent of entities) {
    svg += `  <!-- Entity ${ent.name} -->
  <g transform="translate(${ent.x}, ${ent.y})">
    <!-- Header (Hitam Solid Teks Putih) -->
    <rect width="${ent.width}" height="32" rx="0" fill="#000000" stroke="#000000" stroke-width="1.8" />
    <text x="${ent.width / 2}" y="21" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">${ent.name}</text>
    
    <!-- Body Table (Putih Bersih Garis Hitam) -->
    <rect y="32" width="${ent.width}" height="${ent.height - 32}" rx="0" fill="#ffffff" stroke="#000000" stroke-width="1.8" />
`;

    let rowY = 32;
    for (let i = 0; i < ent.attrs.length; i++) {
      const a = ent.attrs[i];
      const rowBg = i % 2 === 0 ? '#ffffff' : '#f9f9f9';
      let tagSvg = `<text x="12" y="${rowY + 16}" font-size="10" font-weight="bold" font-family="'Courier New', monospace" fill="#666666">&nbsp;&nbsp;&nbsp;&nbsp;</text>`;
      if (a.tag === 'PK') {
        tagSvg = `<text x="12" y="${rowY + 16}" font-size="10" font-weight="bold" font-family="'Courier New', monospace" fill="#000000">[PK]</text>`;
      } else if (a.tag === 'FK') {
        tagSvg = `<text x="12" y="${rowY + 16}" font-size="10" font-weight="bold" font-family="'Courier New', monospace" fill="#000000">[FK]</text>`;
      } else if (a.tag === 'UK') {
        tagSvg = `<text x="12" y="${rowY + 16}" font-size="10" font-weight="bold" font-family="'Courier New', monospace" fill="#000000">[UK]</text>`;
      }

      svg += `    <rect y="${rowY}" width="${ent.width}" height="24" fill="${rowBg}" />
    ${tagSvg}
    <text x="44" y="${rowY + 16}" font-size="11" font-weight="bold" font-family="'Courier New', monospace" fill="#000000">${a.name}</text>
    <text x="${ent.width - 12}" y="${rowY + 16}" font-size="11" font-style="italic" font-family="'Courier New', monospace" fill="#333333" text-anchor="end">${a.type}</text>
    <line x1="0" y1="${rowY + 24}" x2="${ent.width}" y2="${rowY + 24}" stroke="#e0e0e0" stroke-width="1" />
`;
      rowY += 24;
    }

    svg += `  </g>\n`;
  }

  svg += `</svg>`;
  return svg;
}

// 2. Generic Activity Diagram SVG Renderer (MONOKROM HITAM PUTIH)
function renderActivitySvg({ width, height, title, subtitle, lanes, nodes, edges }) {
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background-color:#ffffff; font-family:'Segoe UI', Helvetica, Arial, sans-serif;">
  <defs>
    <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto">
      <path d="M 0 0 L 8 4 L 0 8 Z" fill="#000000" />
    </marker>
  </defs>

  <!-- Title Banner (Hitam Putih) -->
  <g transform="translate(40, 20)">
    <rect width="${width - 80}" height="55" rx="0" fill="#ffffff" stroke="#000000" stroke-width="1.8" />
    <text x="24" y="28" font-size="15" font-weight="bold" fill="#000000">${title}</text>
    <text x="24" y="46" font-size="11" fill="#333333">${subtitle}</text>
  </g>

  <!-- Swimlanes -->
  <g id="swimlanes">
`;

  for (const l of lanes) {
    svg += `    <rect x="${l.x}" y="${l.y}" width="${l.width}" height="${l.height}" fill="#ffffff" stroke="#000000" stroke-width="1.8" />
    <rect x="${l.x}" y="${l.y}" width="${l.width}" height="36" fill="#f2f2f2" stroke="#000000" stroke-width="1.8" />
    <text x="${l.x + l.width / 2}" y="${l.y + 23}" font-size="12" font-weight="bold" fill="#000000" text-anchor="middle">${l.name}</text>
`;
  }
  svg += `  </g>\n\n  <!-- Edges (Transitions Hitam Tegas) -->\n  <g id="edges">\n`;

  for (const e of edges) {
    let d = `M ${e.points[0].x} ${e.points[0].y}`;
    for (let i = 1; i < e.points.length; i++) {
      d += ` L ${e.points[i].x} ${e.points[i].y}`;
    }
    svg += `    <path d="${d}" fill="none" stroke="#000000" stroke-width="1.5" marker-end="url(#arrow)" />\n`;
    if (e.label) {
      const midIdx = Math.floor(e.points.length / 2);
      const lx = (e.points[midIdx - 1].x + e.points[midIdx].x) / 2;
      const ly = (e.points[midIdx - 1].y + e.points[midIdx].y) / 2;
      svg += `    <rect x="${lx - 45}" y="${ly - 9}" width="90" height="18" rx="0" fill="#ffffff" stroke="#000000" stroke-width="1" />
    <text x="${lx}" y="${ly + 4}" font-size="10" font-weight="bold" fill="#000000" text-anchor="middle">${e.label}</text>\n`;
    }
  }
  svg += `  </g>\n\n  <!-- Nodes -->\n  <g id="nodes">\n`;

  for (const n of nodes) {
    if (n.type === 'start') {
      svg += `    <circle cx="${n.x + n.width/2}" cy="${n.y + n.height/2}" r="14" fill="#000000" />\n`;
    } else if (n.type === 'end') {
      svg += `    <circle cx="${n.x + n.width/2}" cy="${n.y + n.height/2}" r="14" fill="#ffffff" stroke="#000000" stroke-width="2" />
    <circle cx="${n.x + n.width/2}" cy="${n.y + n.height/2}" r="8" fill="#000000" />\n`;
    } else if (n.type === 'decision' || n.type === 'merge') {
      const cx = n.x + n.width / 2;
      const cy = n.y + n.height / 2;
      svg += `    <polygon points="${cx},${n.y} ${n.x + n.width},${cy} ${cx},${n.y + n.height} ${n.x},${cy}" fill="#ffffff" stroke="#000000" stroke-width="1.5" />\n`;
      if (n.text) {
        svg += `    <text x="${cx}" y="${cy + 4}" font-size="10" font-weight="bold" fill="#000000" text-anchor="middle">${n.text}</text>\n`;
      }
    } else {
      // Action Node
      svg += `    <rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="12" fill="#ffffff" stroke="#000000" stroke-width="1.5" />\n`;
      const lines = n.text.split('\n');
      const startY = n.y + (n.height / 2) - ((lines.length - 1) * 7);
      lines.forEach((line, idx) => {
        svg += `    <text x="${n.x + n.width / 2}" y="${startY + (idx * 14)}" font-size="11" fill="#000000" text-anchor="middle">${line}</text>\n`;
      });
    }
  }

  svg += `  </g>\n</svg>`;
  return svg;
}

// Data Activity 1: Pemesanan Pelanggan (Hitam Putih)
function generateActivity1Svg() {
  return renderActivitySvg({
    width: 1100,
    height: 1450,
    title: "ACTIVITY DIAGRAM 1: ALUR PEMESANAN MANDIRI & PEMBAYARAN PELANGGAN (QR MEJA)",
    subtitle: "Sistem Pemesanan Dine-in Kedai Kopi Nya'pa Berbasis Next.js & Supabase Realtime",
    lanes: [
      { id: 'cust', name: 'Pelanggan (Customer di Meja)', x: 40, y: 95, width: 330, height: 1310 },
      { id: 'sys', name: 'Sistem Kopi Nya\'pa (Web App & Backend)', x: 370, y: 95, width: 370, height: 1310 },
      { id: 'pay', name: 'Payment Gateway (Midtrans) / Kasir', x: 740, y: 95, width: 320, height: 1310 }
    ],
    nodes: [
      { type: 'start', x: 191, y: 150, width: 28, height: 28 },
      { type: 'action', x: 105, y: 210, width: 200, height: 50, text: 'Pindai QR Code di Meja Kafe\nmenggunakan Smartphone' },
      { type: 'action', x: 455, y: 210, width: 200, height: 50, text: 'Validasi Parameter Meja\n(Cek URL table_id & nomor meja)' },
      { type: 'decision', x: 530, y: 290, width: 50, height: 50, text: 'Valid?' },
      { type: 'action', x: 455, y: 370, width: 200, height: 50, text: 'Tampilkan Layar Panduan\n"Silahkan Pindai QR di Meja Anda"' },
      { type: 'action', x: 455, y: 450, width: 200, height: 50, text: 'Kunci Sesi Meja & Tampilkan\nKatalog Menu (MenuScreen)' },
      { type: 'action', x: 95, y: 450, width: 220, height: 55, text: 'Pilih Menu, Atur Varian\n(Gula, Es, Ukuran) & Tambah Keranjang' },
      { type: 'action', x: 95, y: 535, width: 220, height: 55, text: 'Review Keranjang, Isi Nama Pemesan\n& Masukkan Kupon Promo (Opsional)' },
      { type: 'action', x: 110, y: 620, width: 190, height: 45, text: 'Tekan Tombol\n"Lanjut ke Pembayaran"' },
      { type: 'decision', x: 180, y: 695, width: 50, height: 50, text: 'Metode?' },
      // QRIS
      { type: 'action', x: 455, y: 770, width: 200, height: 50, text: 'Inisialisasi Transaksi ke API\nMidtrans Snap & Buat Token' },
      { type: 'action', x: 800, y: 770, width: 200, height: 50, text: 'Midtrans Render Pop-up\nQRIS / GoPay / ShopeePay' },
      { type: 'action', x: 95, y: 850, width: 220, height: 50, text: 'Pindai QRIS via Mobile Banking /\nE-Wallet & Konfirmasi Bayar' },
      { type: 'action', x: 800, y: 850, width: 200, height: 50, text: 'Kirim Notifikasi Webhook\nStatus "settlement" (Lunas)' },
      { type: 'action', x: 455, y: 850, width: 200, height: 50, text: 'Update Status Pembayaran\nmenjadi "paid" di Database' },
      // Tunai
      { type: 'action', x: 455, y: 950, width: 200, height: 50, text: 'Simpan Pesanan dengan Status\nPembayaran "pending"' },
      { type: 'action', x: 95, y: 950, width: 220, height: 50, text: 'Menuju Meja Kasir, Sebutkan\nNomor Pesanan & Bayar Tunai' },
      { type: 'action', x: 800, y: 950, width: 200, height: 50, text: 'Kasir Terima Pembayaran &\nTekan "Konfirmasi Bayar" di POS' },
      { type: 'action', x: 455, y: 1030, width: 200, height: 45, text: 'Update Status Pembayaran\nmenjadi "paid"' },
      // Merge
      { type: 'merge', x: 535, y: 1105, width: 40, height: 40 },
      { type: 'action', x: 455, y: 1175, width: 200, height: 50, text: 'Kirim Event Realtime Pesanan Baru\nke Kitchen Display Barista (KDS)' },
      { type: 'action', x: 455, y: 1255, width: 200, height: 50, text: 'Alihkan Layar Smartphone ke\nPelacak Seduh (Brew Tracker)' },
      { type: 'action', x: 100, y: 1255, width: 210, height: 50, text: 'Pantau Tahapan Seduh Realtime\n& Estimasi Waktu Penyajian' },
      { type: 'end', x: 191, y: 1345, width: 28, height: 28 }
    ],
    edges: [
      { points: [{ x: 205, y: 178 }, { x: 205, y: 210 }] },
      { points: [{ x: 305, y: 235 }, { x: 455, y: 235 }] },
      { points: [{ x: 555, y: 260 }, { x: 555, y: 290 }] },
      { points: [{ x: 555, y: 340 }, { x: 555, y: 370 }], label: '[Tidak]' },
      { points: [{ x: 455, y: 395 }, { x: 390, y: 395 }, { x: 390, y: 235 }, { x: 305, y: 235 }] },
      { points: [{ x: 580, y: 315 }, { x: 670, y: 315 }, { x: 670, y: 475 }, { x: 655, y: 475 }], label: '[Valid]' },
      { points: [{ x: 455, y: 475 }, { x: 315, y: 475 }] },
      { points: [{ x: 205, y: 505 }, { x: 205, y: 535 }] },
      { points: [{ x: 205, y: 590 }, { x: 205, y: 620 }] },
      { points: [{ x: 205, y: 665 }, { x: 205, y: 695 }] },
      // QRIS
      { points: [{ x: 230, y: 720 }, { x: 350, y: 720 }, { x: 350, y: 795 }, { x: 455, y: 795 }], label: '[QRIS Online]' },
      { points: [{ x: 655, y: 795 }, { x: 800, y: 795 }] },
      { points: [{ x: 900, y: 820 }, { x: 900, y: 835 }, { x: 205, y: 835 }, { x: 205, y: 850 }] },
      { points: [{ x: 315, y: 875 }, { x: 800, y: 875 }] },
      { points: [{ x: 800, y: 875 }, { x: 655, y: 875 }] },
      { points: [{ x: 555, y: 900 }, { x: 555, y: 1105 }] },
      // Tunai
      { points: [{ x: 180, y: 720 }, { x: 80, y: 720 }, { x: 80, y: 975 }, { x: 455, y: 975 }], label: '[Kasir Tunai]' },
      { points: [{ x: 455, y: 975 }, { x: 315, y: 975 }] },
      { points: [{ x: 315, y: 975 }, { x: 800, y: 975 }] },
      { points: [{ x: 900, y: 1000 }, { x: 900, y: 1052 }, { x: 655, y: 1052 }] },
      { points: [{ x: 555, y: 1075 }, { x: 555, y: 1105 }] },
      // Merge
      { points: [{ x: 555, y: 1145 }, { x: 555, y: 1175 }] },
      { points: [{ x: 555, y: 1225 }, { x: 555, y: 1255 }] },
      { points: [{ x: 455, y: 1280 }, { x: 310, y: 1280 }] },
      { points: [{ x: 205, y: 1305 }, { x: 205, y: 1345 }] }
    ]
  });
}

// Data Activity 2: Barista KDS (Hitam Putih)
function generateActivity2Svg() {
  return renderActivitySvg({
    width: 1100,
    height: 1420,
    title: "ACTIVITY DIAGRAM 2: ALUR PEMROSESAN & PENYAJIAN PESANAN (KASIR & BARISTA)",
    subtitle: "Sinkronisasi Kitchen Display System (KDS) & Otomatisasi Reset Sesi Meja Kedai Kopi Nya'pa",
    lanes: [
      { id: 'sys', name: 'Sistem Kopi Nya\'pa (Realtime KDS & POS)', x: 40, y: 95, width: 350, height: 1280 },
      { id: 'staff', name: 'Barista / Kasir (Kitchen Staff)', x: 390, y: 95, width: 340, height: 1280 },
      { id: 'cust', name: 'Pelanggan (Customer di Meja)', x: 730, y: 95, width: 330, height: 1280 }
    ],
    nodes: [
      { type: 'start', x: 201, y: 150, width: 28, height: 28 },
      { type: 'action', x: 110, y: 210, width: 210, height: 50, text: 'Terima Event Realtime Pesanan Lunas\n& Bunyikan Audio Notifikasi Antrean' },
      { type: 'action', x: 110, y: 290, width: 210, height: 50, text: 'Render Kartu Tiket Pesanan di Kolom\n"Antrean Masuk" Antarmuka KDS' },
      { type: 'action', x: 455, y: 290, width: 210, height: 50, text: 'Periksa Rincian Pesanan\n(Item Menu, Suhu, Sugar/Ice, Meja)' },
      { type: 'action', x: 455, y: 370, width: 210, height: 50, text: 'Tekan Tombol "Mulai Meracik"\npada Kartu Antrean KDS' },
      { type: 'action', x: 110, y: 450, width: 210, height: 50, text: 'Update Status "preparing" di DB\n& Siarkan Broadcast Realtime' },
      { type: 'action', x: 790, y: 450, width: 210, height: 50, text: 'Layar Smartphone Menampilkan\nAnimasi "Pesanan Sedang Diseduh"' },
      { type: 'action', x: 455, y: 530, width: 210, height: 50, text: 'Meracik Minuman & Menyiapkan\nHidangan Sesuai Resep Standar' },
      { type: 'action', x: 455, y: 610, width: 210, height: 50, text: 'Tekan Tombol "Pesanan Siap"\nsetelah Hidangan Lengkap di Nampan' },
      { type: 'action', x: 110, y: 690, width: 210, height: 50, text: 'Update Status "ready" di DB\n& Picu Alert Notifikasi Siap Diantar' },
      { type: 'action', x: 790, y: 690, width: 210, height: 50, text: 'Layar Pelanggan Menampilkan Notifikasi\n"Pesanan Siap Diantarkan ke Meja"' },
      { type: 'action', x: 455, y: 770, width: 210, height: 55, text: 'Antarkan Nampan Hidangan Langsung\nke Nomor Meja Pelanggan (Layanan Meja)' },
      { type: 'action', x: 790, y: 770, width: 210, height: 55, text: 'Menerima Hidangan di Meja\n& Menikmati Pesanan' },
      { type: 'action', x: 455, y: 855, width: 210, height: 50, text: 'Tekan Tombol "Selesaikan Pesanan"\npada Antarmuka KDS' },
      { type: 'action', x: 105, y: 935, width: 220, height: 55, text: 'Update Status "completed", Catat\nTimestamp Selesai & Mulai Timer Reset 30s' },
      { type: 'action', x: 790, y: 935, width: 210, height: 55, text: 'Tampilkan Banner "Pesanan Selesai",\nTombol Unduh Struk PDF & Timer Sesi' },
      { type: 'decision', x: 870, y: 1025, width: 50, height: 50, text: 'Aksi?' },
      { type: 'action', x: 750, y: 1110, width: 190, height: 45, text: 'Tekan Tombol\n"Selesaikan & Tutup Sesi Sekarang"' },
      { type: 'action', x: 955, y: 1110, width: 95, height: 45, text: 'Menunggu Timer\n30 Detik Habis' },
      { type: 'action', x: 105, y: 1180, width: 220, height: 50, text: 'Eksekusi API /api/session/reset:\nHapus Cookie Sesi, LocalStorage & Keranjang' },
      { type: 'action', x: 770, y: 1250, width: 250, height: 50, text: 'Redirect Layar ke "Silahkan Pindai QR di Meja"\n(Data Bersih, Aman dari Penyalahgunaan Meja)' },
      { type: 'end', x: 881, y: 1330, width: 28, height: 28 }
    ],
    edges: [
      { points: [{ x: 215, y: 178 }, { x: 215, y: 210 }] },
      { points: [{ x: 215, y: 260 }, { x: 215, y: 290 }] },
      { points: [{ x: 320, y: 315 }, { x: 455, y: 315 }] },
      { points: [{ x: 560, y: 340 }, { x: 560, y: 370 }] },
      { points: [{ x: 455, y: 395 }, { x: 350, y: 395 }, { x: 350, y: 475 }, { x: 320, y: 475 }] },
      { points: [{ x: 320, y: 475 }, { x: 790, y: 475 }] },
      { points: [{ x: 895, y: 500 }, { x: 895, y: 555 }, { x: 665, y: 555 }] },
      { points: [{ x: 560, y: 580 }, { x: 560, y: 610 }] },
      { points: [{ x: 455, y: 635 }, { x: 350, y: 635 }, { x: 350, y: 715 }, { x: 320, y: 715 }] },
      { points: [{ x: 320, y: 715 }, { x: 790, y: 715 }] },
      { points: [{ x: 895, y: 740 }, { x: 895, y: 795 }, { x: 665, y: 795 }] },
      { points: [{ x: 665, y: 795 }, { x: 790, y: 795 }] },
      { points: [{ x: 895, y: 825 }, { x: 895, y: 880 }, { x: 665, y: 880 }] },
      { points: [{ x: 455, y: 880 }, { x: 350, y: 880 }, { x: 350, y: 960 }, { x: 325, y: 960 }] },
      { points: [{ x: 325, y: 960 }, { x: 790, y: 960 }] },
      { points: [{ x: 895, y: 990 }, { x: 895, y: 1025 }] },
      { points: [{ x: 870, y: 1050 }, { x: 845, y: 1050 }, { x: 845, y: 1110 }], label: '[Manual]' },
      { points: [{ x: 920, y: 1050 }, { x: 1000, y: 1050 }, { x: 1000, y: 1110 }], label: '[Auto 30s]' },
      { points: [{ x: 845, y: 1155 }, { x: 845, y: 1205 }, { x: 325, y: 1205 }] },
      { points: [{ x: 1000, y: 1155 }, { x: 1000, y: 1205 }, { x: 325, y: 1205 }] },
      { points: [{ x: 215, y: 1230 }, { x: 215, y: 1275 }, { x: 770, y: 1275 }] },
      { points: [{ x: 895, y: 1300 }, { x: 895, y: 1330 }] }
    ]
  });
}

// Data Activity 3: Admin (Hitam Putih)
function generateActivity3Svg() {
  return renderActivitySvg({
    width: 1100,
    height: 1220,
    title: "ACTIVITY DIAGRAM 3: ALUR MANAJEMEN MENU, MEJA & OPERASIONAL (ADMINISTRATOR)",
    subtitle: "Autentikasi Hak Akses, Tata Kelola Meja / Barcode QR, & Laporan Penjualan Kopi Nya'pa",
    lanes: [
      { id: 'admin', name: 'Administrator Kedai', x: 40, y: 95, width: 330, height: 1080 },
      { id: 'sys', name: 'Sistem (Auth Middleware & Admin Dashboard)', x: 370, y: 95, width: 370, height: 1080 },
      { id: 'db', name: 'Database (Supabase / MySQL)', x: 740, y: 95, width: 320, height: 1080 }
    ],
    nodes: [
      { type: 'start', x: 191, y: 150, width: 28, height: 28 },
      { type: 'action', x: 105, y: 210, width: 200, height: 45, text: 'Akses URL Portal Manajemen\n(/admin/login)' },
      { type: 'action', x: 105, y: 285, width: 200, height: 45, text: 'Masukkan Email & Password\nAdministrator' },
      { type: 'action', x: 455, y: 285, width: 200, height: 45, text: 'Verifikasi Hash Kredensial\nmelalui Auth Middleware' },
      { type: 'decision', x: 530, y: 360, width: 50, height: 50, text: 'Valid?' },
      { type: 'action', x: 455, y: 440, width: 200, height: 45, text: 'Tampilkan Pesan Peringatan\n"Email / Kata Sandi Tidak Cocok"' },
      { type: 'action', x: 455, y: 515, width: 200, height: 50, text: 'Inisialisasi Token Sesi Admin\n& Arahkan ke Dashboard Utama' },
      { type: 'action', x: 100, y: 515, width: 210, height: 50, text: 'Pilih Fitur Manajemen Operasional\npada Sidebar Navigasi' },
      { type: 'decision', x: 180, y: 595, width: 50, height: 50, text: 'Modul?' },
      // Modul 1: Menu
      { type: 'action', x: 90, y: 675, width: 230, height: 50, text: 'Input / Ubah Data Menu, Harga,\nUpload Foto & Toggle Ketersediaan Stok' },
      { type: 'action', x: 455, y: 675, width: 200, height: 50, text: 'Validasi Form Input & Simpan Data\nKatalog ke Tabel menu_items' },
      { type: 'action', x: 800, y: 675, width: 200, height: 50, text: 'Eksekusi Query INSERT/UPDATE/DELETE\npada Tabel menu_items' },
      // Modul 2: Meja & QR
      { type: 'action', x: 90, y: 760, width: 230, height: 50, text: 'Atur Denah Meja, Kapasitas Kursi,\n& Buka Modal Pratinjau QR Meja' },
      { type: 'action', x: 455, y: 760, width: 200, height: 50, text: 'Render Barcode QR Meja Siap Cetak\n& Fasilitas Unduh File Gambar/PDF' },
      { type: 'action', x: 800, y: 760, width: 200, height: 50, text: 'Sinkronisasi Status Meja &\nKapasitas ke Tabel tables' },
      // Modul 3: Laporan
      { type: 'action', x: 90, y: 845, width: 230, height: 50, text: 'Filter Rentang Tanggal Transaksi &\nEkspor Laporan Penjualan Harian/Bulanan' },
      { type: 'action', x: 800, y: 845, width: 200, height: 50, text: 'Query Agregasi Total Omzet, Menu\nTerlaris & Rekapitulasi Pembayaran' },
      { type: 'action', x: 455, y: 845, width: 200, height: 50, text: 'Visualisasikan Grafik Omzet &\nTabel Riwayat Transaksi Kasir' },
      // Merge
      { type: 'merge', x: 185, y: 935, width: 40, height: 40 },
      { type: 'action', x: 105, y: 1005, width: 200, height: 45, text: 'Selesai Tugas & Tekan\nTombol "Logout / Keluar"' },
      { type: 'action', x: 455, y: 1005, width: 200, height: 45, text: 'Hapus Cookie Sesi Admin &\nArahkan Kembali ke Halaman Login' },
      { type: 'end', x: 191, y: 1080, width: 28, height: 28 }
    ],
    edges: [
      { points: [{ x: 205, y: 178 }, { x: 205, y: 210 }] },
      { points: [{ x: 205, y: 255 }, { x: 205, y: 285 }] },
      { points: [{ x: 305, y: 307 }, { x: 455, y: 307 }] },
      { points: [{ x: 555, y: 330 }, { x: 555, y: 360 }] },
      { points: [{ x: 555, y: 410 }, { x: 555, y: 440 }], label: '[Tidak]' },
      { points: [{ x: 455, y: 462 }, { x: 390, y: 462 }, { x: 390, y: 307 }, { x: 305, y: 307 }] },
      { points: [{ x: 580, y: 385 }, { x: 670, y: 385 }, { x: 670, y: 540 }, { x: 655, y: 540 }], label: '[Valid]' },
      { points: [{ x: 455, y: 540 }, { x: 310, y: 540 }] },
      { points: [{ x: 205, y: 565 }, { x: 205, y: 595 }] },
      // Menu
      { points: [{ x: 180, y: 620 }, { x: 60, y: 620 }, { x: 60, y: 700 }, { x: 90, y: 700 }], label: '[Kelola Menu]' },
      { points: [{ x: 320, y: 700 }, { x: 455, y: 700 }] },
      { points: [{ x: 655, y: 700 }, { x: 800, y: 700 }] },
      { points: [{ x: 900, y: 725 }, { x: 900, y: 955 }, { x: 225, y: 955 }] },
      // Meja
      { points: [{ x: 205, y: 645 }, { x: 205, y: 760 }], label: '[Kelola Meja/QR]' },
      { points: [{ x: 320, y: 785 }, { x: 455, y: 785 }] },
      { points: [{ x: 655, y: 785 }, { x: 800, y: 785 }] },
      { points: [{ x: 900, y: 810 }, { x: 900, y: 955 }, { x: 225, y: 955 }] },
      // Laporan
      { points: [{ x: 230, y: 620 }, { x: 350, y: 620 }, { x: 350, y: 870 }, { x: 320, y: 870 }], label: '[Laporan]' },
      { points: [{ x: 320, y: 870 }, { x: 800, y: 870 }] },
      { points: [{ x: 800, y: 870 }, { x: 655, y: 870 }] },
      { points: [{ x: 555, y: 895 }, { x: 555, y: 955 }, { x: 225, y: 955 }] },
      // Logout
      { points: [{ x: 205, y: 975 }, { x: 205, y: 1005 }] },
      { points: [{ x: 305, y: 1027 }, { x: 455, y: 1027 }] },
      { points: [{ x: 555, y: 1050 }, { x: 555, y: 1094 }, { x: 219, y: 1094 }] }
    ]
  });
}

function generateHtmlPreview(erdSvg, act1Svg, act2Svg, act3Svg) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pratinjau Diagram Resmi Laporan PjBL (Hitam Putih) — Kopi Nya'pa</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5; color: #000000; margin: 0; padding: 24px; }
    .container { max-width: 1400px; margin: 0 auto; }
    .header { background: #000000; color: white; padding: 24px 32px; border-radius: 8px; margin-bottom: 24px; }
    .header h1 { margin: 0 0 8px 0; font-size: 24px; }
    .header p { margin: 0; font-size: 14px; opacity: 0.9; }
    .card { background: white; border-radius: 8px; padding: 24px; margin-bottom: 32px; border: 1px solid #000000; }
    .card-title { font-size: 18px; font-weight: bold; color: #000000; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 8px; }
    .btn { background: #000000; color: white; text-decoration: none; padding: 8px 16px; border-radius: 4px; font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; border: 1px solid #000000; }
    .btn:hover { background: #333333; }
    .btn-secondary { background: #ffffff; color: #000000; border: 1px solid #000000; }
    .btn-secondary:hover { background: #f0f0f0; }
    .svg-container { overflow-x: auto; background: #ffffff; border: 1px solid #cccccc; border-radius: 4px; padding: 16px; text-align: center; }
    .svg-container svg { max-width: 100%; height: auto; }
    .tabs { display: flex; gap: 8px; margin-bottom: 20px; border-bottom: 2px solid #000000; padding-bottom: 8px; }
    .tab-btn { background: none; border: 1px solid transparent; padding: 10px 18px; font-size: 14px; font-weight: 600; color: #555555; cursor: pointer; border-radius: 4px; }
    .tab-btn.active { background: #000000; color: #ffffff; }
    .diagram-panel { display: none; }
    .diagram-panel.active { display: block; }
    .info-box { background: #ffffff; border: 1px solid #000000; border-left: 6px solid #000000; padding: 14px 18px; border-radius: 4px; margin-bottom: 20px; font-size: 14px; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Diagram Resmi Laporan PjBL (Standar Cetak Hitam Putih / Monokrom)</h1>
      <p>Sistem Kasir dan Pemesanan Kedai Kopi Nya'pa — SMK Negeri 4 Kota Malang</p>
    </div>

    <div class="info-box">
      <strong>Format Monokrom Hitam Putih Sesuai Standar Laporan Akademik:</strong>
      <p style="margin: 6px 0 0 0;">
        Semua diagram telah disesuaikan ke format <strong>Hitam Putih (Monokrom)</strong> sehingga saat laporan Word dicetak pada kertas HVS atau difotokopi, gambar tetap sangat tajam, bersih, memiliki kontras tinggi, dan tidak buram/abu-abu pudar.
      </p>
    </div>

    <div class="card">
      <div class="tabs">
        <button class="tab-btn active" onclick="switchTab(0)">1. ERD (Crow's Foot 3NF)</button>
        <button class="tab-btn" onclick="switchTab(1)">2. Activity: Pemesanan QR</button>
        <button class="tab-btn" onclick="switchTab(2)">3. Activity: Barista & KDS</button>
        <button class="tab-btn" onclick="switchTab(3)">4. Activity: Admin Dashboard</button>
      </div>

      <!-- PANEL 1: ERD -->
      <div class="diagram-panel active" id="panel-0">
        <div class="card-title">
          <span>Entity Relationship Diagram (ERD) — Crow's Foot 3NF (Hitam Putih)</span>
          <div>
            <a href="erd_kopi_nyapa.svg" download class="btn">Unduh SVG</a>
            <a href="erd_kopi_nyapa.drawio" download class="btn btn-secondary">Unduh .drawio</a>
          </div>
        </div>
        <div class="svg-container">
          ${erdSvg}
        </div>
      </div>

      <!-- PANEL 2: Activity Pemesanan -->
      <div class="diagram-panel" id="panel-1">
        <div class="card-title">
          <span>Activity Diagram 1: Pemesanan Mandiri & Pembayaran Pelanggan (Hitam Putih)</span>
          <div>
            <a href="activity_pemesanan_pelanggan.svg" download class="btn">Unduh SVG</a>
            <a href="activity_pemesanan_pelanggan.drawio" download class="btn btn-secondary">Unduh .drawio</a>
          </div>
        </div>
        <div class="svg-container">
          ${act1Svg}
        </div>
      </div>

      <!-- PANEL 3: Activity Barista -->
      <div class="diagram-panel" id="panel-2">
        <div class="card-title">
          <span>Activity Diagram 2: Pemrosesan & Penyajian Pesanan Barista (Hitam Putih)</span>
          <div>
            <a href="activity_pemrosesan_barista.svg" download class="btn">Unduh SVG</a>
            <a href="activity_pemrosesan_barista.drawio" download class="btn btn-secondary">Unduh .drawio</a>
          </div>
        </div>
        <div class="svg-container">
          ${act2Svg}
        </div>
      </div>

      <!-- PANEL 4: Activity Admin -->
      <div class="diagram-panel" id="panel-3">
        <div class="card-title">
          <span>Activity Diagram 3: Manajemen Menu, Meja & Operasional Admin (Hitam Putih)</span>
          <div>
            <a href="activity_manajemen_admin.svg" download class="btn">Unduh SVG</a>
            <a href="activity_manajemen_admin.drawio" download class="btn btn-secondary">Unduh .drawio</a>
          </div>
        </div>
        <div class="svg-container">
          ${act3Svg}
        </div>
      </div>
    </div>
  </div>

  <script>
    function switchTab(idx) {
      const tabs = document.querySelectorAll('.tab-btn');
      const panels = document.querySelectorAll('.diagram-panel');
      tabs.forEach((t, i) => t.classList.toggle('active', i === idx));
      panels.forEach((p, i) => p.classList.toggle('active', i === idx));
    }
  </script>
</body>
</html>`;
}

function main() {
  console.log('Generating Monochrome Black & White SVGs and HTML previewer...');
  const erdSvg = generateErdSvg();
  const act1Svg = generateActivity1Svg();
  const act2Svg = generateActivity2Svg();
  const act3Svg = generateActivity3Svg();
  const htmlContent = generateHtmlPreview(erdSvg, act1Svg, act2Svg, act3Svg);

  const targetDirs = [
    path.resolve(__dirname, '../public/diagrams'),
    path.resolve(__dirname, '../../public/diagrams'),
    path.resolve('C:/Users/X13/.gemini/antigravity/brain/382fc21e-5cbd-4657-81e7-bd187570c8db')
  ];

  for (const d of targetDirs) {
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'erd_kopi_nyapa.svg'), erdSvg, 'utf8');
    fs.writeFileSync(path.join(d, 'activity_pemesanan_pelanggan.svg'), act1Svg, 'utf8');
    fs.writeFileSync(path.join(d, 'activity_pemrosesan_barista.svg'), act2Svg, 'utf8');
    fs.writeFileSync(path.join(d, 'activity_manajemen_admin.svg'), act3Svg, 'utf8');
    fs.writeFileSync(path.join(d, 'lihat_diagram.html'), htmlContent, 'utf8');
  }

  console.log('Successfully generated all Monochrome Black & White SVGs and HTML previewer!');
}

main();
