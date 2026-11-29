const fs = require('fs');
const path = require('path');

function escapeXml(unsafe) {
  if (typeof unsafe !== 'string') return '';
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildXmlCell({ id, value = '', style = '', vertex = false, edge = false, source, target, x, y, width, height, points = [], parent = '1' }) {
  let xml = `      <mxCell id="${escapeXml(id)}" `;
  if (value) xml += `value="${escapeXml(value)}" `;
  if (style) xml += `style="${escapeXml(style)}" `;
  if (vertex) xml += `vertex="1" `;
  if (edge) xml += `edge="1" `;
  if (source) xml += `source="${escapeXml(source)}" `;
  if (target) xml += `target="${escapeXml(target)}" `;
  xml += `parent="${escapeXml(parent)}">\n`;

  if (vertex && x !== undefined && y !== undefined) {
    xml += `        <mxGeometry x="${x}" y="${y}" width="${width}" height="${height}" as="geometry" />\n`;
  } else if (edge) {
    xml += `        <mxGeometry relative="1" as="geometry">\n`;
    if (points && points.length > 0) {
      xml += `          <Array as="points">\n`;
      for (const pt of points) {
        xml += `            <mxPoint x="${pt.x}" y="${pt.y}" />\n`;
      }
      xml += `          </Array>\n`;
    }
    xml += `        </mxGeometry>\n`;
  }
  xml += `      </mxCell>\n`;
  return xml;
}

// -------------------------------------------------------------
// 1. ERD CROW'S FOOT NOTATION BUILDER (MONOKROM / HITAM PUTIH AKADEMIK)
// -------------------------------------------------------------
function generateErdXml() {
  let xml = '';

  // Header Box (Title)
  xml += buildXmlCell({
    id: 'header_title',
    value: '&lt;b style=&quot;font-size:16px;color:#000000;&quot;&gt;ENTITY RELATIONSHIP DIAGRAM (ERD) — KOPI NYA&apos;PA&lt;/b&gt;&lt;br/&gt;&lt;span style=&quot;font-size:12px;color:#333333;&quot;&gt;Model Relasional Crow&apos;s Foot Notation (Normalisasi Bentuk Ketiga / 3NF)&lt;br/&gt;SMK Negeri 4 Malang — Program Keahlian Rekayasa Perangkat Lunak (RPL)&lt;/span&gt;',
    style: 'shape=rect;rounded=0;whiteSpace=wrap;html=1;verticalAlign=middle;align=left;spacingLeft=16;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;',
    vertex: true,
    x: 50,
    y: 20,
    width: 700,
    height: 70
  });

  // Legend Box (Hitam Putih)
  xml += buildXmlCell({
    id: 'legend_box',
    value: '&lt;b style=&quot;color:#000000;&quot;&gt;LEGENDA NOTASI CROW&apos;S FOOT (HITAM PUTIH):&lt;/b&gt;&lt;br/&gt;' +
           '&lt;b&gt;||&lt;/b&gt; : Mandatory One (Pasti Satu)&lt;br/&gt;' +
           '&lt;b&gt;O|&lt;/b&gt; : Zero or One (Nol atau Satu)&lt;br/&gt;' +
           '&lt;b&gt;|{&lt;/b&gt; : One to Many (Satu atau Banyak)&lt;br/&gt;' +
           '&lt;b&gt;O{&lt;/b&gt; : Zero to Many (Nol atau Banyak)&lt;br/&gt;' +
           '&lt;b&gt;[PK]&lt;/b&gt; Primary Key | &lt;b&gt;[FK]&lt;/b&gt; Foreign Key | &lt;b&gt;[UK]&lt;/b&gt; Unique',
    style: 'shape=rect;rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=middle;spacingLeft=12;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;fontSize=11;fontColor=#000000;',
    vertex: true,
    x: 1180,
    y: 20,
    width: 370,
    height: 80
  });

  const entities = [
    {
      id: 'ent_tables',
      name: 'TABLES (Meja Kedai)',
      x: 50,
      y: 120,
      width: 290,
      height: 250,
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
      id: 'ent_orders',
      name: 'ORDERS (Transaksi Pesanan)',
      x: 440,
      y: 120,
      width: 320,
      height: 440,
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
      id: 'ent_order_items',
      name: 'ORDER_ITEMS (Detail Pesanan / 3NF)',
      x: 860,
      y: 120,
      width: 300,
      height: 330,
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
      id: 'ent_menu_items',
      name: 'MENU_ITEMS (Katalog Hidangan)',
      x: 1250,
      y: 120,
      width: 300,
      height: 300,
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
      id: 'ent_categories',
      name: 'CATEGORIES (Kategori Menu)',
      x: 1250,
      y: 490,
      width: 300,
      height: 170,
      attrs: [
        { name: 'id', type: 'VARCHAR(50)', tag: 'PK' },
        { name: 'name', type: 'VARCHAR(100)', tag: 'NN' },
        { name: 'description', type: 'TEXT', tag: '' },
        { name: 'display_order', type: 'INT', tag: 'NN' },
        { name: 'created_at', type: 'TIMESTAMP', tag: 'NN' }
      ]
    },
    {
      id: 'ent_staff',
      name: 'STAFF (Pengguna Internal / Hak Akses)',
      x: 440,
      y: 630,
      width: 320,
      height: 220,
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
      id: 'ent_promos',
      name: 'PROMOS (Voucher Diskon Kedai)',
      x: 50,
      y: 450,
      width: 290,
      height: 220,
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
      id: 'ent_chat',
      name: 'CHAT_MESSAGES (Tanya Barista Live)',
      x: 860,
      y: 520,
      width: 300,
      height: 190,
      attrs: [
        { name: 'id', type: 'VARCHAR(100)', tag: 'PK' },
        { name: 'order_id', type: 'VARCHAR(100)', tag: 'FK' },
        { name: 'sender', type: 'ENUM', tag: 'NN' },
        { name: 'message', type: 'TEXT', tag: 'NN' },
        { name: 'sent_at', type: 'TIMESTAMP', tag: 'NN' }
      ]
    }
  ];

  // Render Entities (Monokrom Hitam Putih)
  for (const ent of entities) {
    xml += buildXmlCell({
      id: ent.id,
      value: `&lt;b&gt;${ent.name}&lt;/b&gt;`,
      style: 'swimlane;fontStyle=0;childLayout=stackLayout;horizontal=1;startSize=30;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginBottom=0;align=center;fontSize=12;fontFamily=Segoe UI,Helvetica,sans-serif;whiteSpace=wrap;html=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#000000;fontColor=#ffffff;',
      vertex: true,
      x: ent.x,
      y: ent.y,
      width: ent.width,
      height: ent.height
    });

    let currentY = 30;
    for (let i = 0; i < ent.attrs.length; i++) {
      const attr = ent.attrs[i];
      let tagHtml = '';
      if (attr.tag === 'PK') {
        tagHtml = '&lt;b style=&quot;color:#000000;&quot;&gt;[PK]&lt;/b&gt; ';
      } else if (attr.tag === 'FK') {
        tagHtml = '&lt;b style=&quot;color:#000000;&quot;&gt;[FK]&lt;/b&gt; ';
      } else if (attr.tag === 'UK') {
        tagHtml = '&lt;b style=&quot;color:#000000;&quot;&gt;[UK]&lt;/b&gt; ';
      } else {
        tagHtml = '&lt;span style=&quot;color:#666666;&quot;&gt;&amp;nbsp;&amp;nbsp;&amp;nbsp;&amp;nbsp;&lt;/span&gt; ';
      }

      const rowBg = i % 2 === 0 ? '#ffffff' : '#f9f9f9';
      const rowVal = `${tagHtml}&lt;b style=&quot;color:#000000;&quot;&gt;${attr.name}&lt;/b&gt; : &lt;i style=&quot;color:#333333;&quot;&gt;${attr.type}&lt;/i&gt;`;

      xml += buildXmlCell({
        id: `${ent.id}_row_${i}`,
        value: rowVal,
        style: `text;strokeColor=none;fillColor=${rowBg};align=left;verticalAlign=middle;spacingLeft=8;spacingRight=8;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;whiteSpace=wrap;html=1;fontSize=11;fontFamily=Courier New,Consolas,monospace;fontColor=#000000;`,
        vertex: true,
        x: 0,
        y: currentY,
        width: ent.width,
        height: 24,
        parent: ent.id
      });
      currentY += 24;
    }
  }

  // Crow's Foot Relationships (Hitam Tegas)
  const relations = [
    {
      id: 'rel_tables_orders',
      source: 'ent_tables',
      target: 'ent_orders',
      label: 'ditempati oleh\n(1 : 0..N)',
      startArrow: 'ERmandOne',
      endArrow: 'ERzeroToMany',
      points: [{ x: 340, y: 220 }, { x: 440, y: 220 }]
    },
    {
      id: 'rel_orders_order_items',
      source: 'ent_orders',
      target: 'ent_order_items',
      label: 'memiliki rincian\n(1 : 1..N)',
      startArrow: 'ERmandOne',
      endArrow: 'ERoneToMany',
      points: [{ x: 760, y: 220 }, { x: 860, y: 220 }]
    },
    {
      id: 'rel_menu_order_items',
      source: 'ent_menu_items',
      target: 'ent_order_items',
      label: 'dipesan pada\n(1 : 0..N)',
      startArrow: 'ERmandOne',
      endArrow: 'ERzeroToMany',
      points: [{ x: 1250, y: 220 }, { x: 1160, y: 220 }]
    },
    {
      id: 'rel_categories_menu',
      source: 'ent_categories',
      target: 'ent_menu_items',
      label: 'mengelompokkan\n(1 : 0..N)',
      startArrow: 'ERmandOne',
      endArrow: 'ERzeroToMany',
      points: [{ x: 1400, y: 490 }, { x: 1400, y: 420 }]
    },
    {
      id: 'rel_staff_orders',
      source: 'ent_staff',
      target: 'ent_orders',
      label: 'diproses barista\n(0..1 : 0..N)',
      startArrow: 'ERzeroToOne',
      endArrow: 'ERzeroToMany',
      points: [{ x: 600, y: 630 }, { x: 600, y: 560 }]
    },
    {
      id: 'rel_promos_orders',
      source: 'ent_promos',
      target: 'ent_orders',
      label: 'diterapkan pada\n(0..1 : 0..N)',
      startArrow: 'ERzeroToOne',
      endArrow: 'ERzeroToMany',
      points: [{ x: 340, y: 530 }, { x: 440, y: 380 }]
    },
    {
      id: 'rel_orders_chat',
      source: 'ent_orders',
      target: 'ent_chat',
      label: 'memiliki obrolan\n(1 : 0..N)',
      startArrow: 'ERmandOne',
      endArrow: 'ERzeroToMany',
      points: [{ x: 760, y: 450 }, { x: 860, y: 570 }]
    }
  ];

  for (const rel of relations) {
    xml += buildXmlCell({
      id: rel.id,
      value: rel.label,
      style: `edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.8;fontSize=10;fontFamily=Segoe UI,sans-serif;fontColor=#000000;fontStyle=1;startArrow=${rel.startArrow};startFill=0;endArrow=${rel.endArrow};endFill=0;labelBackgroundColor=#ffffff;`,
      edge: true,
      source: rel.source,
      target: rel.target,
      points: rel.points
    });
  }

  return xml;
}

// -------------------------------------------------------------
// 2. ACTIVITY DIAGRAM 1: PEMESANAN MANDIRI & PEMBAYARAN (HITAM PUTIH)
// -------------------------------------------------------------
function generateActivityPemesananXml() {
  let xml = '';

  xml += buildXmlCell({
    id: 'act1_title',
    value: '&lt;b style=&quot;font-size:15px;color:#000000;&quot;&gt;ACTIVITY DIAGRAM 1: ALUR PEMESANAN MANDIRI &amp; PEMBAYARAN PELANGGAN (QR MEJA)&lt;/b&gt;&lt;br/&gt;&lt;span style=&quot;font-size:11px;color:#333333;&quot;&gt;Sistem Pemesanan Dine-in Kedai Kopi Nya&apos;pa Berbasis Next.js &amp; Supabase Realtime&lt;/span&gt;',
    style: 'shape=rect;rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;align=center;verticalAlign=middle;',
    vertex: true,
    x: 40,
    y: 20,
    width: 1020,
    height: 50
  });

  const lanes = [
    { id: 'lane_p1_cust', name: 'Pelanggan (Customer di Meja)', x: 40, y: 90, width: 330, height: 1330 },
    { id: 'lane_p1_sys', name: 'Sistem Kopi Nya\'pa (Web App & Backend)', x: 370, y: 90, width: 370, height: 1330 },
    { id: 'lane_p1_pay', name: 'Payment Gateway (Midtrans) / Kasir', x: 740, y: 90, width: 320, height: 1330 }
  ];

  for (const l of lanes) {
    xml += buildXmlCell({
      id: l.id,
      value: `&lt;b&gt;${l.name}&lt;/b&gt;`,
      style: 'swimlane;whiteSpace=wrap;html=1;startSize=34;strokeColor=#000000;strokeWidth=1.8;fillColor=#ffffff;fontStyle=1;fontSize=12;fontFamily=Segoe UI,sans-serif;fontColor=#000000;align=center;collapsible=0;',
      vertex: true,
      x: l.x,
      y: l.y,
      width: l.width,
      height: l.height
    });
  }

  // Start Node
  xml += buildXmlCell({
    id: 'node_start1',
    value: '',
    style: 'ellipse;fillColor=#000000;strokeColor=#000000;html=1;',
    vertex: true,
    x: 195,
    y: 150,
    width: 28,
    height: 28
  });

  const actionStyle = 'rounded=1;whiteSpace=wrap;html=1;arcSize=20;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;fontSize=11;fontFamily=Segoe UI,sans-serif;';
  const decisionStyle = 'rhombus;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;fontSize=10;fontFamily=Segoe UI,sans-serif;';

  xml += buildXmlCell({ id: 'act1_scan', value: 'Pindai QR Code di Meja Kafe\nmenggunakan Smartphone', style: actionStyle, vertex: true, x: 110, y: 210, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act1_val_qr', value: 'Validasi Parameter Meja\n(Cek URL table_id & nomor meja)', style: actionStyle, vertex: true, x: 455, y: 210, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'dec1_qr', value: 'Meja\nValid?', style: decisionStyle, vertex: true, x: 530, y: 290, width: 50, height: 50 });
  xml += buildXmlCell({ id: 'act1_err_qr', value: 'Tampilkan Halaman Panduan\n"Silahkan Pindai QR di Meja Anda"', style: actionStyle, vertex: true, x: 455, y: 370, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act1_show_menu', value: 'Kunci Sesi Meja & Tampilkan\nKatalog Menu (MenuScreen)', style: actionStyle, vertex: true, x: 455, y: 450, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act1_choose_items', value: 'Pilih Menu, Atur Varian\n(Gula, Es, Ukuran) & Tambah Keranjang', style: actionStyle, vertex: true, x: 100, y: 450, width: 220, height: 55 });
  xml += buildXmlCell({ id: 'act1_review_cart', value: 'Review Keranjang, Isi Nama Pemesan\n& Masukkan Kupon Promo (Opsional)', style: actionStyle, vertex: true, x: 100, y: 535, width: 220, height: 55 });
  xml += buildXmlCell({ id: 'act1_checkout_btn', value: 'Tekan Tombol\n"Lanjut ke Pembayaran"', style: actionStyle, vertex: true, x: 115, y: 620, width: 190, height: 45 });
  xml += buildXmlCell({ id: 'dec1_pay_method', value: 'Pilihan\nMetode?', style: decisionStyle, vertex: true, x: 185, y: 695, width: 50, height: 50 });
  // Online
  xml += buildXmlCell({ id: 'act1_req_snap', value: 'Inisialisasi Transaksi ke API\nMidtrans Snap & Buat Token', style: actionStyle, vertex: true, x: 455, y: 770, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act1_show_snap', value: 'Midtrans Render Pop-up\nQRIS / GoPay / ShopeePay', style: actionStyle, vertex: true, x: 800, y: 770, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act1_pay_online', value: 'Pindai QRIS via Mobile Banking /\nE-Wallet & Konfirmasi Bayar', style: actionStyle, vertex: true, x: 100, y: 850, width: 220, height: 50 });
  xml += buildXmlCell({ id: 'act1_webhook', value: 'Kirim Notifikasi Webhook\nStatus "settlement" (Lunas)', style: actionStyle, vertex: true, x: 800, y: 850, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act1_set_paid_online', value: 'Update Status Pembayaran\nmenjadi "paid" di Database', style: actionStyle, vertex: true, x: 455, y: 850, width: 200, height: 50 });
  // Tunai
  xml += buildXmlCell({ id: 'act1_rec_pending', value: 'Simpan Pesanan dengan Status\nPembayaran "pending"', style: actionStyle, vertex: true, x: 455, y: 950, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act1_pay_cashier', value: 'Menuju Meja Kasir, Sebutkan\nNomor Pesanan & Bayar Tunai', style: actionStyle, vertex: true, x: 100, y: 950, width: 220, height: 50 });
  xml += buildXmlCell({ id: 'act1_confirm_cashier', value: 'Kasir Terima Pembayaran &\nTekan "Konfirmasi Bayar" di POS', style: actionStyle, vertex: true, x: 800, y: 950, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act1_set_paid_cash', value: 'Update Status Pembayaran\nmenjadi "paid"', style: actionStyle, vertex: true, x: 455, y: 1030, width: 200, height: 45 });
  // Merge
  xml += buildXmlCell({ id: 'merge1_pay', value: '', style: decisionStyle, vertex: true, x: 535, y: 1110, width: 40, height: 40 });
  xml += buildXmlCell({ id: 'act1_broadcast', value: 'Kirim Event Realtime Pesanan Baru\nke Kitchen Display Barista (KDS)', style: actionStyle, vertex: true, x: 455, y: 1180, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act1_show_tracker', value: 'Alihkan Layar Smartphone ke\nPelacak Seduh (Brew Tracker)', style: actionStyle, vertex: true, x: 455, y: 1260, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act1_monitor_brew', value: 'Pantau Tahapan Seduh Realtime\n& Estimasi Waktu Penyajian', style: actionStyle, vertex: true, x: 105, y: 1260, width: 210, height: 50 });
  // End
  xml += buildXmlCell({ id: 'node_end1', value: '', style: 'ellipse;html=1;shape=endState;fillColor=#000000;strokeColor=#000000;strokeWidth=2;', vertex: true, x: 196, y: 1345, width: 28, height: 28 });

  const edges = [
    { source: 'node_start1', target: 'act1_scan' },
    { source: 'act1_scan', target: 'act1_val_qr' },
    { source: 'act1_val_qr', target: 'dec1_qr' },
    { source: 'dec1_qr', target: 'act1_err_qr', label: '[Tidak Valid]' },
    { source: 'act1_err_qr', target: 'act1_scan', points: [{ x: 390, y: 395 }, { x: 390, y: 235 }] },
    { source: 'dec1_qr', target: 'act1_show_menu', label: '[Valid]' },
    { source: 'act1_show_menu', target: 'act1_choose_items' },
    { source: 'act1_choose_items', target: 'act1_review_cart' },
    { source: 'act1_review_cart', target: 'act1_checkout_btn' },
    { source: 'act1_checkout_btn', target: 'dec1_pay_method' },
    // Online
    { source: 'dec1_pay_method', target: 'act1_req_snap', label: '[Online QRIS]' },
    { source: 'act1_req_snap', target: 'act1_show_snap' },
    { source: 'act1_show_snap', target: 'act1_pay_online' },
    { source: 'act1_pay_online', target: 'act1_webhook' },
    { source: 'act1_webhook', target: 'act1_set_paid_online' },
    { source: 'act1_set_paid_online', target: 'merge1_pay' },
    // Tunai
    { source: 'dec1_pay_method', target: 'act1_rec_pending', label: '[Kasir / Tunai]' },
    { source: 'act1_rec_pending', target: 'act1_pay_cashier' },
    { source: 'act1_pay_cashier', target: 'act1_confirm_cashier' },
    { source: 'act1_confirm_cashier', target: 'act1_set_paid_cash' },
    { source: 'act1_set_paid_cash', target: 'merge1_pay' },
    // Lanjut
    { source: 'merge1_pay', target: 'act1_broadcast' },
    { source: 'act1_broadcast', target: 'act1_show_tracker' },
    { source: 'act1_show_tracker', target: 'act1_monitor_brew' },
    { source: 'act1_monitor_brew', target: 'node_end1' }
  ];

  let edgeIdx = 1;
  for (const e of edges) {
    xml += buildXmlCell({
      id: `act1_edge_${edgeIdx++}`,
      value: e.label || '',
      style: 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;fontSize=10;fontColor=#000000;fontFamily=Segoe UI,sans-serif;',
      edge: true,
      source: e.source,
      target: e.target,
      points: e.points || []
    });
  }

  return xml;
}

// -------------------------------------------------------------
// 3. ACTIVITY DIAGRAM 2: BARISTA & KDS (HITAM PUTIH)
// -------------------------------------------------------------
function generateActivityBaristaXml() {
  let xml = '';

  xml += buildXmlCell({
    id: 'act2_title',
    value: '&lt;b style=&quot;font-size:15px;color:#000000;&quot;&gt;ACTIVITY DIAGRAM 2: ALUR PEMROSESAN &amp; PENYAJIAN PESANAN (KASIR &amp; BARISTA)&lt;/b&gt;&lt;br/&gt;&lt;span style=&quot;font-size:11px;color:#333333;&quot;&gt;Sinkronisasi Kitchen Display System (KDS) &amp; Otomatisasi Reset Sesi Meja Kedai Kopi Nya&apos;pa&lt;/span&gt;',
    style: 'shape=rect;rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;align=center;verticalAlign=middle;',
    vertex: true,
    x: 40,
    y: 20,
    width: 1020,
    height: 50
  });

  const lanes = [
    { id: 'lane_p2_sys', name: 'Sistem Kopi Nya\'pa (Realtime KDS & POS)', x: 40, y: 90, width: 350, height: 1300 },
    { id: 'lane_p2_staff', name: 'Barista / Kasir (Kitchen Staff)', x: 390, y: 90, width: 340, height: 1300 },
    { id: 'lane_p2_cust', name: 'Pelanggan (Customer di Meja)', x: 730, y: 90, width: 330, height: 1300 }
  ];

  for (const l of lanes) {
    xml += buildXmlCell({
      id: l.id,
      value: `&lt;b&gt;${l.name}&lt;/b&gt;`,
      style: 'swimlane;whiteSpace=wrap;html=1;startSize=34;strokeColor=#000000;strokeWidth=1.8;fillColor=#ffffff;fontStyle=1;fontSize=12;fontFamily=Segoe UI,sans-serif;fontColor=#000000;align=center;collapsible=0;',
      vertex: true,
      x: l.x,
      y: l.y,
      width: l.width,
      height: l.height
    });
  }

  // Start Node
  xml += buildXmlCell({
    id: 'node_start2',
    value: '',
    style: 'ellipse;fillColor=#000000;strokeColor=#000000;html=1;',
    vertex: true,
    x: 201,
    y: 150,
    width: 28,
    height: 28
  });

  const actionStyle = 'rounded=1;whiteSpace=wrap;html=1;arcSize=20;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;fontSize=11;fontFamily=Segoe UI,sans-serif;';
  const decisionStyle = 'rhombus;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;fontSize=10;fontFamily=Segoe UI,sans-serif;';

  xml += buildXmlCell({ id: 'act2_recv_order', value: 'Terima Event Realtime Pesanan Lunas\n& Bunyikan Audio Notifikasi Antrean', style: actionStyle, vertex: true, x: 110, y: 210, width: 210, height: 50 });
  xml += buildXmlCell({ id: 'act2_show_kds', value: 'Render Kartu Tiket Pesanan di Kolom\n"Antrean Masuk" Antarmuka KDS', style: actionStyle, vertex: true, x: 110, y: 290, width: 210, height: 50 });
  xml += buildXmlCell({ id: 'act2_inspect', value: 'Periksa Rincian Pesanan\n(Item Menu, Suhu, Sugar/Ice, Meja)', style: actionStyle, vertex: true, x: 460, y: 290, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act2_btn_prepare', value: 'Tekan Tombol "Mulai Meracik"\npada Kartu Antrean KDS', style: actionStyle, vertex: true, x: 460, y: 370, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act2_set_preparing', value: 'Update Status "preparing" di DB\n& Siarkan Broadcast Realtime', style: actionStyle, vertex: true, x: 110, y: 450, width: 210, height: 50 });
  xml += buildXmlCell({ id: 'act2_cust_brewing', value: 'Layar Smartphone Menampilkan\nAnimasi "Pesanan Sedang Diseduh"', style: actionStyle, vertex: true, x: 790, y: 450, width: 210, height: 50 });
  xml += buildXmlCell({ id: 'act2_brew_coffee', value: 'Meracik Minuman & Menyiapkan\nHidangan Sesuai Resep Standar', style: actionStyle, vertex: true, x: 460, y: 530, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act2_btn_ready', value: 'Tekan Tombol "Pesanan Siap"\nsetelah Hidangan Lengkap di Nampan', style: actionStyle, vertex: true, x: 460, y: 610, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act2_set_ready', value: 'Update Status "ready" di DB\n& Picu Alert Notifikasi Siap Diantar', style: actionStyle, vertex: true, x: 110, y: 690, width: 210, height: 50 });
  xml += buildXmlCell({ id: 'act2_cust_ready', value: 'Layar Pelanggan Menampilkan Notifikasi\n"Pesanan Siap Diantarkan ke Meja"', style: actionStyle, vertex: true, x: 790, y: 690, width: 210, height: 50 });
  xml += buildXmlCell({ id: 'act2_deliver_food', value: 'Antarkan Nampan Hidangan Langsung\nke Nomor Meja Pelanggan (Layanan Meja)', style: actionStyle, vertex: true, x: 460, y: 770, width: 200, height: 55 });
  xml += buildXmlCell({ id: 'act2_receive_food', value: 'Menerima Hidangan di Meja\n& Menikmati Pesanan', style: actionStyle, vertex: true, x: 790, y: 770, width: 210, height: 55 });
  xml += buildXmlCell({ id: 'act2_btn_complete', value: 'Tekan Tombol "Selesaikan Pesanan"\npada Antarmuka KDS', style: actionStyle, vertex: true, x: 460, y: 855, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act2_set_completed', value: 'Update Status "completed", Catat\nTimestamp Selesai & Mulai Timer Reset 30s', style: actionStyle, vertex: true, x: 105, y: 935, width: 220, height: 55 });
  xml += buildXmlCell({ id: 'act2_show_receipt', value: 'Tampilkan Banner "Pesanan Selesai",\nTombol Unduh Struk PDF & Timer Sesi', style: actionStyle, vertex: true, x: 790, y: 935, width: 210, height: 55 });
  xml += buildXmlCell({ id: 'dec2_reset_action', value: 'Aksi\nPelanggan?', style: decisionStyle, vertex: true, x: 870, y: 1025, width: 50, height: 50 });
  xml += buildXmlCell({ id: 'act2_click_reset_manual', value: 'Tekan Tombol\n"Selesaikan & Tutup Sesi Sekarang"', style: actionStyle, vertex: true, x: 760, y: 1110, width: 190, height: 45 });
  xml += buildXmlCell({ id: 'act2_wait_timer', value: 'Menunggu Hitung Mundur\n30 Detik Berakhir Otomatis', style: actionStyle, vertex: true, x: 960, y: 1110, width: 90, height: 45 });
  xml += buildXmlCell({ id: 'act2_exec_reset_api', value: 'Eksekusi API /api/session/reset:\nHapus Cookie Sesi, LocalStorage & Keranjang', style: actionStyle, vertex: true, x: 105, y: 1180, width: 220, height: 50 });
  xml += buildXmlCell({ id: 'act2_redirect_scan', value: 'Redirect Layar ke "Silahkan Pindai QR di Meja"\n(Data Bersih, Aman dari Penyalahgunaan Meja)', style: actionStyle, vertex: true, x: 770, y: 1250, width: 250, height: 50 });
  xml += buildXmlCell({ id: 'node_end2', value: '', style: 'ellipse;html=1;shape=endState;fillColor=#000000;strokeColor=#000000;strokeWidth=2;', vertex: true, x: 881, y: 1330, width: 28, height: 28 });

  const edges2 = [
    { source: 'node_start2', target: 'act2_recv_order' },
    { source: 'act2_recv_order', target: 'act2_show_kds' },
    { source: 'act2_show_kds', target: 'act2_inspect' },
    { source: 'act2_inspect', target: 'act2_btn_prepare' },
    { source: 'act2_btn_prepare', target: 'act2_set_preparing' },
    { source: 'act2_set_preparing', target: 'act2_cust_brewing' },
    { source: 'act2_cust_brewing', target: 'act2_brew_coffee' },
    { source: 'act2_brew_coffee', target: 'act2_btn_ready' },
    { source: 'act2_btn_ready', target: 'act2_set_ready' },
    { source: 'act2_set_ready', target: 'act2_cust_ready' },
    { source: 'act2_cust_ready', target: 'act2_deliver_food' },
    { source: 'act2_deliver_food', target: 'act2_receive_food' },
    { source: 'act2_receive_food', target: 'act2_btn_complete' },
    { source: 'act2_btn_complete', target: 'act2_set_completed' },
    { source: 'act2_set_completed', target: 'act2_show_receipt' },
    { source: 'act2_show_receipt', target: 'dec2_reset_action' },
    { source: 'dec2_reset_action', target: 'act2_click_reset_manual', label: '[Manual]' },
    { source: 'dec2_reset_action', target: 'act2_wait_timer', label: '[Auto 30s]' },
    { source: 'act2_click_reset_manual', target: 'act2_exec_reset_api' },
    { source: 'act2_wait_timer', target: 'act2_exec_reset_api', points: [{ x: 1005, y: 1195 }] },
    { source: 'act2_exec_reset_api', target: 'act2_redirect_scan' },
    { source: 'act2_redirect_scan', target: 'node_end2' }
  ];

  let edgeIdx2 = 1;
  for (const e of edges2) {
    xml += buildXmlCell({
      id: `act2_edge_${edgeIdx2++}`,
      value: e.label || '',
      style: 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;fontSize=10;fontColor=#000000;fontFamily=Segoe UI,sans-serif;',
      edge: true,
      source: e.source,
      target: e.target,
      points: e.points || []
    });
  }

  return xml;
}

// -------------------------------------------------------------
// 4. ACTIVITY DIAGRAM 3: ADMIN DASHBOARD (HITAM PUTIH)
// -------------------------------------------------------------
function generateActivityAdminXml() {
  let xml = '';

  xml += buildXmlCell({
    id: 'act3_title',
    value: '&lt;b style=&quot;font-size:15px;color:#000000;&quot;&gt;ACTIVITY DIAGRAM 3: ALUR MANAJEMEN MENU, MEJA &amp; OPERASIONAL (ADMINISTRATOR)&lt;/b&gt;&lt;br/&gt;&lt;span style=&quot;font-size:11px;color:#333333;&quot;&gt;Autentikasi Hak Akses, Tata Kelola Meja / Barcode QR, &amp; Laporan Penjualan Kopi Nya&apos;pa&lt;/span&gt;',
    style: 'shape=rect;rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;align=center;verticalAlign=middle;',
    vertex: true,
    x: 40,
    y: 20,
    width: 1020,
    height: 50
  });

  const lanes = [
    { id: 'lane_p3_admin', name: 'Administrator Kedai', x: 40, y: 90, width: 330, height: 1250 },
    { id: 'lane_p3_sys', name: 'Sistem (Auth Middleware & Admin Dashboard)', x: 370, y: 90, width: 370, height: 1250 },
    { id: 'lane_p3_db', name: 'Database (Supabase / MySQL)', x: 740, y: 90, width: 320, height: 1250 }
  ];

  for (const l of lanes) {
    xml += buildXmlCell({
      id: l.id,
      value: `&lt;b&gt;${l.name}&lt;/b&gt;`,
      style: 'swimlane;whiteSpace=wrap;html=1;startSize=34;strokeColor=#000000;strokeWidth=1.8;fillColor=#ffffff;fontStyle=1;fontSize=12;fontFamily=Segoe UI,sans-serif;fontColor=#000000;align=center;collapsible=0;',
      vertex: true,
      x: l.x,
      y: l.y,
      width: l.width,
      height: l.height
    });
  }

  // Start Node
  xml += buildXmlCell({
    id: 'node_start3',
    value: '',
    style: 'ellipse;fillColor=#000000;strokeColor=#000000;html=1;',
    vertex: true,
    x: 195,
    y: 150,
    width: 28,
    height: 28
  });

  const actionStyle = 'rounded=1;whiteSpace=wrap;html=1;arcSize=20;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;fontSize=11;fontFamily=Segoe UI,sans-serif;';
  const decisionStyle = 'rhombus;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;fontSize=10;fontFamily=Segoe UI,sans-serif;';

  xml += buildXmlCell({ id: 'act3_open_login', value: 'Akses URL Portal Manajemen\n(/admin/login)', style: actionStyle, vertex: true, x: 110, y: 210, width: 200, height: 45 });
  xml += buildXmlCell({ id: 'act3_input_login', value: 'Masukkan Email & Password\nAdministrator', style: actionStyle, vertex: true, x: 110, y: 285, width: 200, height: 45 });
  xml += buildXmlCell({ id: 'act3_verify_auth', value: 'Verifikasi Hash Kredensial\nmelalui Auth Middleware', style: actionStyle, vertex: true, x: 455, y: 285, width: 200, height: 45 });
  xml += buildXmlCell({ id: 'dec3_auth', value: 'Autentikasi\nValid?', style: decisionStyle, vertex: true, x: 530, y: 360, width: 50, height: 50 });
  xml += buildXmlCell({ id: 'act3_err_auth', value: 'Tampilkan Pesan Peringatan\n"Email / Kata Sandi Tidak Cocok"', style: actionStyle, vertex: true, x: 455, y: 440, width: 200, height: 45 });
  xml += buildXmlCell({ id: 'act3_succ_auth', value: 'Inisialisasi Token Sesi Admin\n& Arahkan ke Dashboard Utama', style: actionStyle, vertex: true, x: 455, y: 515, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act3_choose_nav', value: 'Pilih Fitur Manajemen Operasional\npada Sidebar Navigasi', style: actionStyle, vertex: true, x: 105, y: 515, width: 210, height: 50 });
  xml += buildXmlCell({ id: 'dec3_feature', value: 'Pilihan\nModul?', style: decisionStyle, vertex: true, x: 185, y: 595, width: 50, height: 50 });
  // Menu
  xml += buildXmlCell({ id: 'act3_mod_menu', value: 'Input / Ubah Data Menu, Harga,\nUpload Foto & Toggle Ketersediaan Stok', style: actionStyle, vertex: true, x: 95, y: 675, width: 230, height: 50 });
  xml += buildXmlCell({ id: 'act3_val_menu', value: 'Validasi Form Input & Simpan Data\nKatalog ke Tabel menu_items', style: actionStyle, vertex: true, x: 455, y: 675, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act3_db_menu', value: 'Eksekusi Query INSERT/UPDATE/DELETE\npada Tabel menu_items', style: actionStyle, vertex: true, x: 800, y: 675, width: 200, height: 50 });
  // Meja
  xml += buildXmlCell({ id: 'act3_mod_table', value: 'Atur Denah Meja, Kapasitas Kursi,\n& Buka Modal Pratinjau QR Meja', style: actionStyle, vertex: true, x: 95, y: 760, width: 230, height: 50 });
  xml += buildXmlCell({ id: 'act3_gen_qr', value: 'Render Barcode QR Meja Siap Cetak\n& Fasilitas Unduh File Gambar/PDF', style: actionStyle, vertex: true, x: 455, y: 760, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act3_db_table', value: 'Sinkronisasi Status Meja &\nKapasitas ke Tabel tables', style: actionStyle, vertex: true, x: 800, y: 760, width: 200, height: 50 });
  // Laporan
  xml += buildXmlCell({ id: 'act3_mod_report', value: 'Filter Rentang Tanggal Transaksi &\nEkspor Laporan Penjualan Harian/Bulanan', style: actionStyle, vertex: true, x: 95, y: 845, width: 230, height: 50 });
  xml += buildXmlCell({ id: 'act3_db_report', value: 'Query Agregasi Total Omzet, Menu\nTerlaris & Rekapitulasi Pembayaran', style: actionStyle, vertex: true, x: 800, y: 845, width: 200, height: 50 });
  xml += buildXmlCell({ id: 'act3_render_report', value: 'Visualisasikan Grafik Omzet &\nTabel Riwayat Transaksi Kasir', style: actionStyle, vertex: true, x: 455, y: 845, width: 200, height: 50 });
  // Merge
  xml += buildXmlCell({ id: 'merge3_modul', value: '', style: decisionStyle, vertex: true, x: 190, y: 935, width: 40, height: 40 });
  xml += buildXmlCell({ id: 'act3_btn_logout', value: 'Selesai Tugas & Tekan\nTombol "Logout / Keluar"', style: actionStyle, vertex: true, x: 110, y: 1010, width: 200, height: 45 });
  xml += buildXmlCell({ id: 'act3_destroy_auth', value: 'Hapus Cookie Sesi Admin &\nArahkan Kembali ke Halaman Login', style: actionStyle, vertex: true, x: 455, y: 1010, width: 200, height: 45 });
  xml += buildXmlCell({ id: 'node_end3', value: '', style: 'ellipse;html=1;shape=endState;fillColor=#000000;strokeColor=#000000;strokeWidth=2;', vertex: true, x: 196, y: 1090, width: 28, height: 28 });

  const edges3 = [
    { source: 'node_start3', target: 'act3_open_login' },
    { source: 'act3_open_login', target: 'act3_input_login' },
    { source: 'act3_input_login', target: 'act3_verify_auth' },
    { source: 'act3_verify_auth', target: 'dec3_auth' },
    { source: 'dec3_auth', target: 'act3_err_auth', label: '[Tidak Valid]' },
    { source: 'act3_err_auth', target: 'act3_input_login', points: [{ x: 390, y: 462 }, { x: 390, y: 307 }] },
    { source: 'dec3_auth', target: 'act3_succ_auth', label: '[Valid]' },
    { source: 'act3_succ_auth', target: 'act3_choose_nav' },
    { source: 'act3_choose_nav', target: 'dec3_feature' },
    // Modul Menu
    { source: 'dec3_feature', target: 'act3_mod_menu', label: '[Kelola Menu]' },
    { source: 'act3_mod_menu', target: 'act3_val_menu' },
    { source: 'act3_val_menu', target: 'act3_db_menu' },
    { source: 'act3_db_menu', target: 'merge3_modul', points: [{ x: 900, y: 740 }, { x: 900, y: 955 }] },
    // Modul Meja
    { source: 'dec3_feature', target: 'act3_mod_table', label: '[Kelola Meja/QR]' },
    { source: 'act3_mod_table', target: 'act3_gen_qr' },
    { source: 'act3_gen_qr', target: 'act3_db_table' },
    { source: 'act3_db_table', target: 'merge3_modul', points: [{ x: 900, y: 825 }, { x: 900, y: 955 }] },
    // Modul Laporan
    { source: 'dec3_feature', target: 'act3_mod_report', label: '[Laporan]' },
    { source: 'act3_mod_report', target: 'act3_db_report' },
    { source: 'act3_db_report', target: 'act3_render_report' },
    { source: 'act3_render_report', target: 'merge3_modul', points: [{ x: 555, y: 955 }] },
    // Logout
    { source: 'merge3_modul', target: 'act3_btn_logout' },
    { source: 'act3_btn_logout', target: 'act3_destroy_auth' },
    { source: 'act3_destroy_auth', target: 'node_end3', points: [{ x: 555, y: 1104 }] }
  ];

  let edgeIdx3 = 1;
  for (const e of edges3) {
    xml += buildXmlCell({
      id: `act3_edge_${edgeIdx3++}`,
      value: e.label || '',
      style: 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;fontSize=10;fontColor=#000000;fontFamily=Segoe UI,sans-serif;',
      edge: true,
      source: e.source,
      target: e.target,
      points: e.points || []
    });
  }

  return xml;
}

function wrapDrawioDiagram(id, name, width, height, contentXml) {
  return `  <diagram id="${escapeXml(id)}" name="${escapeXml(name)}">
    <mxGraphModel dx="1422" dy="794" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${width}" pageHeight="${height}" background="#ffffff" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
${contentXml}      </root>
    </mxGraphModel>
  </diagram>`;
}

function wrapDrawioFile(diagrams) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" modified="${new Date().toISOString()}" agent="Antigravity" version="24.0.0" type="device">
${diagrams.join('\n')}
</mxfile>`;
}

function main() {
  console.log('Generating Black and White (Monochrome) Draw.io diagrams...');

  const erdXml = generateErdXml();
  const act1Xml = generateActivityPemesananXml();
  const act2Xml = generateActivityBaristaXml();
  const act3Xml = generateActivityAdminXml();

  const erdFile = wrapDrawioFile([
    wrapDrawioDiagram('page_erd', 'ERD - Crow\'s Foot 3NF (Hitam Putih)', 1600, 950, erdXml)
  ]);
  const act1File = wrapDrawioFile([
    wrapDrawioDiagram('page_act1', 'Activity - Pemesanan Pelanggan (Hitam Putih)', 1100, 1450, act1Xml)
  ]);
  const act2File = wrapDrawioFile([
    wrapDrawioDiagram('page_act2', 'Activity - Kasir & Barista KDS (Hitam Putih)', 1100, 1450, act2Xml)
  ]);
  const act3File = wrapDrawioFile([
    wrapDrawioDiagram('page_act3', 'Activity - Manajemen Admin (Hitam Putih)', 1100, 1380, act3Xml)
  ]);
  const allDiagramsFile = wrapDrawioFile([
    wrapDrawioDiagram('page_erd', '1. ERD (Hitam Putih)', 1600, 950, erdXml),
    wrapDrawioDiagram('page_act1', '2. Activity - Pemesanan (Hitam Putih)', 1100, 1450, act1Xml),
    wrapDrawioDiagram('page_act2', '3. Activity - Barista KDS (Hitam Putih)', 1100, 1450, act2Xml),
    wrapDrawioDiagram('page_act3', '4. Activity - Admin (Hitam Putih)', 1100, 1380, act3Xml)
  ]);

  const outputDirs = [
    path.resolve(__dirname, '../public/diagrams'),
    path.resolve(__dirname, '../../public/diagrams'),
    path.resolve('C:/Users/X13/.gemini/antigravity/brain/382fc21e-5cbd-4657-81e7-bd187570c8db')
  ];

  for (const outDir of outputDirs) {
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'erd_kopi_nyapa.drawio'), erdFile, 'utf8');
    fs.writeFileSync(path.join(outDir, 'activity_pemesanan_pelanggan.drawio'), act1File, 'utf8');
    fs.writeFileSync(path.join(outDir, 'activity_pemrosesan_barista.drawio'), act2File, 'utf8');
    fs.writeFileSync(path.join(outDir, 'activity_manajemen_admin.drawio'), act3File, 'utf8');
    fs.writeFileSync(path.join(outDir, 'kopi_nyapa_semua_diagram.drawio'), allDiagramsFile, 'utf8');
  }

  console.log('Successfully generated Monochrome Black & White Draw.io diagram files!');
}

main();
