const fs = require('fs');
const path = require('path');

// Helper to create WordprocessingML paragraph
function createP(text, style = 'BodyText', options = {}) {
  const { bold = false, italic = false, align = 'both', indent = true, keepNext = false, spaceBefore = 0, spaceAfter = 0 } = options;
  let pPr = `<w:pPr><w:pStyle w:val="${style}"/>`;
  if (keepNext) pPr += `<w:keepNext/>`;
  if (spaceBefore > 0 || spaceAfter > 0) pPr += `<w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}"/>`;
  else pPr += `<w:spacing w:line="360" w:lineRule="auto"/>`;
  if (indent) pPr += `<w:ind w:firstLine="709"/>`;
  if (align) pPr += `<w:jc w:val="${align}"/>`;
  pPr += `</w:pPr>`;

  let rPr = `<w:rPr>`;
  if (bold) rPr += `<w:b/>`;
  if (italic) rPr += `<w:i/>`;
  rPr += `</w:rPr>`;

  const escapedText = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return `<w:p>${pPr}<w:r>${rPr}<w:t xml:space="preserve">${escapedText}</w:t></w:r></w:p>`;
}

function createH2(title, bookmarkId, bookmarkName) {
  return `<w:p><w:pPr><w:pStyle w:val="Heading2"/><w:spacing w:line="360" w:lineRule="auto"/></w:pPr><w:bookmarkStart w:id="${bookmarkId}" w:name="${bookmarkName}"/><w:r><w:t>${title}</w:t></w:r><w:bookmarkEnd w:id="${bookmarkId}"/></w:p>`;
}

function createCaption(text, figNum) {
  return `<w:p><w:pPr><w:pStyle w:val="Caption"/><w:spacing w:before="60" w:after="200"/><w:jc w:val="center"/></w:pPr><w:r><w:t xml:space="preserve">Gambar ${figNum} ${text}</w:t></w:r></w:p>`;
}

function createTable(headers, rows) {
  let tbl = `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="0" w:type="auto"/><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstCol="1" w:lastCol="0" w:noHBand="0" w:noVBand="1"/></w:tblPr>`;
  
  tbl += `<w:tr><w:trPr><w:tblHeader/></w:trPr>`;
  for (const h of headers) {
    tbl += `<w:tc><w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>${h}</w:t></w:r></w:p></w:tc>`;
  }
  tbl += `</w:tr>`;

  for (const r of rows) {
    tbl += `<w:tr>`;
    for (let i = 0; i < r.length; i++) {
      const cell = r[i];
      const align = i === 0 && r.length > 3 ? 'center' : (i === 1 && r.length > 3 ? 'left' : 'left');
      tbl += `<w:tc><w:p><w:pPr><w:jc w:val="${align}"/><w:spacing w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:t>${cell}</w:t></w:r></w:p></w:tc>`;
    }
    tbl += `</w:tr>`;
  }

  tbl += `</w:tbl>`;
  return tbl;
}

function createTofEntry(text, pageNum, anchor = '') {
  return `<w:p><w:pPr><w:pStyle w:val="TableofFigures"/><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="7927"/></w:tabs><w:spacing w:after="120"/><w:ind w:right="851"/><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:noProof/></w:rPr><w:t xml:space="preserve">${text}</w:t></w:r><w:r><w:rPr><w:noProof/></w:rPr><w:tab/></w:r><w:r><w:rPr><w:noProof/></w:rPr><w:t>${pageNum}</w:t></w:r></w:p>`;
}

function main() {
  console.log('Starting full report document revision...');
  const originalDocx = path.resolve('C:/Users/X13/.gemini/antigravity/brain/382fc21e-5cbd-4657-81e7-bd187570c8db/.user_uploaded/media_1795921411420_f4a3d7c2.docx');
  const docPath = path.resolve(__dirname, '../../docx_extracted/word/document.xml');
  
  let content = fs.readFileSync(docPath, 'utf8');

  // 1. REVISE DAFTAR TABEL
  console.log('Revising DAFTAR TABEL...');
  const dtStartIdx = content.indexOf('<w:bookmarkStart w:id="9902" w:name="_Toc9900002"/>');
  const dtEndIdx = content.indexOf('<w:bookmarkStart w:id="9903" w:name="_Toc9900003"/>');
  
  if (dtStartIdx !== -1 && dtEndIdx !== -1) {
    const pDtStart = content.indexOf('</w:p>', dtStartIdx) + 6;
    const pDtEnd = content.lastIndexOf('<w:p', dtEndIdx);
    
    let newDtXml = '';
    const tablesList = [
      ['Tabel 1 Teknologi yang Digunakan', '11'],
      ['Tabel 2 Jadwal Proyek', '12'],
      ['Tabel 3 Business Model Canvas Kopi Nya’pa', '13'],
      ['Tabel 4 Kebutuhan Fungsional', '14'],
      ['Tabel 5 Kebutuhan Non Fungsional', '15'],
      ['Tabel 6 Tabel Staff', '27'],
      ['Tabel 7 Tabel Tables (Meja Kedai)', '27'],
      ['Tabel 8 Tabel Categories (Kategori Menu)', '28'],
      ['Tabel 9 Tabel Menu Items (Katalog Hidangan)', '28'],
      ['Tabel 10 Tabel Orders (Header Transaksi Pesanan)', '29'],
      ['Tabel 11 Tabel Order Items (Detail Item Pesanan / 3NF)', '30'],
      ['Tabel 12 Tabel Promos (Voucher Promo Kedai)', '30'],
      ['Tabel 13 Tabel Chat Messages (Tanya Barista Live)', '31'],
      ['Tabel 14 Informasi Dokumen PRD', '41']
    ];
    for (const [title, p] of tablesList) {
      newDtXml += createTofEntry(title, p);
    }
    content = content.slice(0, pDtStart) + newDtXml + content.slice(pDtEnd);
  }

  // 2. REVISE DAFTAR GAMBAR
  console.log('Revising DAFTAR GAMBAR...');
  const dgStartIdx = content.indexOf('<w:bookmarkStart w:id="9903" w:name="_Toc9900003"/>');
  const dgEndIdx = content.indexOf('<w:bookmarkStart w:id="9904" w:name="_Toc9900004"/>');

  if (dgStartIdx !== -1 && dgEndIdx !== -1) {
    const pDgStart = content.indexOf('</w:p>', dgStartIdx) + 6;
    const pDgEnd = content.lastIndexOf('<w:p', dgEndIdx);

    let newDgXml = '';
    const figuresList = [
      ['Gambar 1 Alur Perencanaan dan Pelaksanaan Proyek', '10'],
      ['Gambar 2 Use Case Diagram Kopi Nya’pa', '16'],
      ['Gambar 3 Activity Diagram Pemesanan Mandiri dan Pembayaran Pelanggan (QR Meja)', '18'],
      ['Gambar 4 Activity Diagram Pemrosesan dan Penyajian Pesanan (Kasir & Barista KDS)', '20'],
      ['Gambar 5 Activity Diagram Manajemen Menu, Meja, dan Operasional Administrator', '22'],
      ['Gambar 6 Entity Relationship Diagram (ERD) Model Relasional Crow\'s Foot 3NF', '24'],
      ['Gambar 7 Wireframe Alur Antarmuka Pemesanan Kopi Nya’pa', '28'],
      ['Gambar 8 Mockup Web Halaman Beranda dan Menu', '33'],
      ['Gambar 9 Mockup Web Dashboard Kasir', '33'],
      ['Gambar 10 Mockup Web Dashboard Admin', '34'],
      ['Gambar 11 Mockup Mobile Beranda dan Menu', '35'],
      ['Gambar 12 Mockup Mobile Keranjang', '35'],
      ['Gambar 13 Mockup Mobile Pembayaran', '36'],
      ['Gambar 14 Mockup Mobile Status Pesanan', '36'],
      ['Gambar 15 Dokumentasi Kegiatan Pengerjaan Proyek', '42']
    ];
    for (const [title, p] of figuresList) {
      newDgXml += createTofEntry(title, p);
    }
    content = content.slice(0, pDgStart) + newDgXml + content.slice(pDgEnd);
  }

  // 3. REVISE BAB 1.1 LATAR BELAKANG & BAB 3.1 GAMBARAN UMUM
  console.log('Refining Background & Overview text...');
  content = content.replace(
    /untuk dine-in atau memilih mode take-away/g,
    'untuk dine-in dengan pengantaran langsung ke meja pelanggan secara gratis'
  );
  content = content.replace(
    /memilih mode dine-in atau take-away/g,
    'melakukan pemesanan meja dine-in mandiri'
  );
  content = content.replace(
    /delapan activity diagram/g,
    'tiga activity diagram berbasis swimlane'
  );
  content = content.replace(
    /ERD dengan empat entitas/g,
    'ERD model relasional Crow’s Foot 3NF dengan delapan entitas'
  );

  // 4. REVISE SECTION 4.7: ACTIVITY DIAGRAM
  console.log('Revising Section 4.7...');
  const actStart = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1043" w:name="_Toc9001043"/>'));
  const erdStart = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1052" w:name="_Toc9001052"/>'));

  let newActXml = createH2('Activity Diagram', '1043', '_Toc9001043');
  newActXml += createP('Activity diagram merupakan diagram pemodelan pada Unified Modeling Language (UML) yang menggambarkan aliran proses kerja (workflow) atau aktivitas sistem secara prosedural, mulai dari titik awal (initial node), percabangan keputusan (decision node), hingga penyelesaian akhir proses (final node). Pada perancangan sistem Kopi Nya’pa, seluruh aktivitas bisnis dikelompokkan ke dalam tiga alur proses utama yang dipartisi menggunakan swimlane berdasarkan aktor penanggung jawab: Pelanggan, Sistem, Barista/Kasir, Payment Gateway Midtrans, dan Administrator.');

  // 4.7.1
  newActXml += createP('4.7.1 Alur Pemesanan Mandiri dan Pembayaran Pelanggan (QR Meja)', 'BodyText', { bold: true, indent: false });
  newActXml += createP('Aktor yang terlibat: Pelanggan, Sistem Kopi Nya’pa, Payment Gateway (Midtrans) / Kasir.');
  newActXml += createP('Alur ini merepresentasikan perjalanan interaksi pelanggan saat berada di kedai:');
  newActXml += createP('1. Pelanggan memindai QR code unik yang terpasang pada meja fisik menggunakan kamera smartphone.');
  newActXml += createP('2. Sistem memvalidasi parameter table_id dan nomor meja. Apabila URL tidak valid, sistem menampilkan layar panduan wajib pindai QR meja; apabila valid, sesi meja dikunci dan katalog menu digital disajikan.');
  newActXml += createP('3. Pelanggan memilih sajian menu, menentukan varian (level gula, es, ukuran porsi, pilihan susu), menambahkan instruksi racik khusus, dan memasukkannya ke keranjang.');
  newActXml += createP('4. Pelanggan memeriksa rincian pesanan pada layar Review Order, mengisi nama pemesan, dan memasukkan kode kupon promo diskon (jika memiliki).');
  newActXml += createP('5. Pada tahap pembayaran, pelanggan memilih salah satu metode:');
  newActXml += createP('   a. Pembayaran Daring (Midtrans QRIS / E-Wallet): Sistem menginisialisasi transaksi via Midtrans Snap API dan memunculkan pop-up barcode QRIS. Setelah pelanggan membayar di aplikasi mobile banking/e-wallet, webhook Midtrans mengirimkan notifikasi status settlement, lalu sistem mengubah status pembayaran menjadi paid.');
  newActXml += createP('   b. Pembayaran Tunai Kasir: Sistem mencatat pesanan berstatus pending. Pelanggan menuju meja kasir untuk membayar tunai. Kasir mengonfirmasi penerimaan uang pada aplikasi POS sehingga status transaksi berubah menjadi paid.');
  newActXml += createP('6. Sistem menyiarkan event pesanan lunas secara realtime ke Kitchen Display System (KDS) Barista dan mengarahkan smartphone pelanggan ke layar Pelacak Seduh (Brew Tracker).');
  newActXml += createCaption('Activity Diagram Pemesanan Mandiri dan Pembayaran Pelanggan (QR Meja)', '3');

  // 4.7.2
  newActXml += createP('4.7.2 Alur Pemrosesan dan Penyajian Pesanan (Kasir dan Barista KDS)', 'BodyText', { bold: true, indent: false });
  newActXml += createP('Aktor yang terlibat: Sistem Realtime (KDS & POS), Barista / Kasir, Pelanggan di Meja.');
  newActXml += createP('Alur ini menggambarkan tahapan operasional dapur kedai hingga pengantaran hidangan ke meja dan perlindungan keamanan sesi meja:');
  newActXml += createP('1. Sistem menerima broadcast pesanan baru melalui saluran WebSocket Supabase Realtime, membunyikan notifikasi audio antrean dapur, dan menampilkan tiket pesanan di kolom Antrean Masuk KDS.');
  newActXml += createP('2. Barista memeriksa spesifikasi racikan menu (varian rasa, suhu, takaran gula/es, dan nomor meja tujuan).');
  newActXml += createP('3. Barista menekan tombol "Mulai Meracik". Sistem memperbarui status pesanan menjadi preparing secara realtime, memicu visual animasi seduh aktif di smartphone pelanggan.');
  newActXml += createP('4. Barista meracik minuman kopi dan menyiapkan kudapan sesuai SOP resep kedai.');
  newActXml += createP('5. Setelah pesanan lengkap di atas nampan, Barista menekan tombol "Pesanan Siap". Status pesanan diperbarui menjadi ready dan memunculkan pemberitahuan kesiapan hidangan.');
  newActXml += createP('6. Barista atau pelayan mengantarkan nampan hidangan langsung ke nomor meja pelanggan sebagai layanan meja gratis (complimentary table service).');
  newActXml += createP('7. Pelanggan menerima dan menikmati hidangan di meja.');
  newActXml += createP('8. Barista menekan tombol "Selesaikan Pesanan" pada antarmuka KDS. Sistem mengubah status transaksi menjadi completed.');
  newActXml += createP('9. Pengamanan Sesi Meja Otomatis: Sistem menampilkan banner pesanan selesai, tombol unduh struk digital PDF, dan mengaktifkan timer hitung mundur reset otomatis selama 30 detik. Pelanggan dapat menutup sesi seketika atau menunggu 30 detik. Sistem mengeksekusi endpoint /api/session/reset untuk menghapus cookie sesi dan membersihkan cache keranjang, mengembalikan tampilan ke layar wajib pindai QR agar pelanggan berikutnya di meja tersebut tidak dapat mengakses data pesanan sebelumnya.');
  newActXml += createCaption('Activity Diagram Pemrosesan dan Penyajian Pesanan (Kasir & Barista KDS)', '4');

  // 4.7.3
  newActXml += createP('4.7.3 Alur Manajemen Menu, Meja, dan Operasional (Administrator)', 'BodyText', { bold: true, indent: false });
  newActXml += createP('Aktor yang terlibat: Administrator Kedai, Sistem Middleware / Auth, Database.');
  newActXml += createP('Alur ini mencakup hak akses dan tata kelola platform oleh admin kedai:');
  newActXml += createP('1. Administrator mengakses portal manajemen /admin/login dan memasukkan email serta kata sandi.');
  newActXml += createP('2. Auth Middleware memverifikasi kredensial. Jika tidak cocok, dimunculkan peringatan kesalahan; jika valid, sesi otentikasi diterbitkan dan diarahkan ke Dashboard Utama.');
  newActXml += createP('3. Administrator memilih modul operasional:');
  newActXml += createP('   a. Modul Kelola Menu: Input produk baru, perbarui harga, upload foto hidangan, atau atur sakelar ketersediaan bahan (is_available). Perubahan disimpan ke tabel menu_items.');
  newActXml += createP('   b. Modul Kelola Meja & QR: Penataan nomor meja, kapasitas kursi, dan generate barcode QR beresolusi tinggi siap unduh/cetak untuk ditempel pada meja fisik.');
  newActXml += createP('   c. Modul Laporan Penjualan: Filter rentang tanggal transaksi untuk menampilkan agregasi omzet total, rincian metode pembayaran, dan grafik menu terlaris.');
  newActXml += createP('4. Administrator menekan tombol "Logout" setelah selesai bertugas. Sistem menghancurkan token sesi cookie dan mengembalikan layar ke form login.');
  newActXml += createCaption('Activity Diagram Manajemen Menu, Meja, dan Operasional Administrator', '5');

  // 5. REVISE SECTION 4.8: ERD
  console.log('Revising Section 4.8...');
  let newErdXml = createH2('ERD', '1052', '_Toc9001052');
  newErdXml += createP('Entity Relationship Diagram (ERD) adalah pemodelan konseptual dan logis basis data yang menggambarkan struktur entitas, atribut kunci, tipe data, serta aturan kardinalitas hubungan antar entitas. Perancangan basis data Kopi Nya’pa menerapkan model relasional Crow’s Foot Notation yang telah memenuhi kaidah Normalisasi Bentuk Ketiga (Third Normal Form / 3NF).');
  newErdXml += createP('Melalui normalisasi 3NF, data pesanan induk (ORDERS) dipisahkan secara tegas dengan baris detail item hidangan (ORDER_ITEMS). Hal ini mengeliminasi duplikasi data dan anomali pembaruan, serta memastikan integritas referensial data transaksi.');
  newErdXml += createCaption('Entity Relationship Diagram (ERD) Model Relasional Crow\'s Foot 3NF', '6');
  newErdXml += createP('Struktur relasi dan derajat kardinalitas Crow’s Foot antar entitas adalah sebagai berikut:');
  newErdXml += createP('1. TABLES ke ORDERS (One-to-Many / 1 : 0..N): Satu meja fisik (TABLES) dapat memiliki banyak transaksi riwayat pesanan (ORDERS), namun setiap pesanan wajib terikat tepat pada satu meja kedai fisik (Mandatory One).');
  newErdXml += createP('2. ORDERS ke ORDER_ITEMS (One-to-Many / 1 : 1..N): Satu pesanan (ORDERS) wajib memiliki sekurang-kurangnya satu atau banyak rincian hidangan (ORDER_ITEMS). Setiap baris rincian hanya merujuk pada tepat satu nota pesanan induk.');
  newErdXml += createP('3. MENU_ITEMS ke ORDER_ITEMS (One-to-Many / 1 : 0..N): Satu produk menu (MENU_ITEMS) dapat dipesan dalam nol atau banyak baris transaksi pelanggan.');
  newErdXml += createP('4. CATEGORIES ke MENU_ITEMS (One-to-Many / 1 : 0..N): Satu kategori hidangan mengelompokkan banyak item menu, dan setiap menu terdaftar tepat pada satu kategori.');
  newErdXml += createP('5. STAFF ke ORDERS (Zero-or-One-to-Many / 0..1 : 0..N): Satu akun staf barista/kasir dapat memproses banyak pesanan kedai. Pesanan mandiri pada tahap awal belum memiliki staf penanggung jawab (NULL), lalu terisi saat barista mulai meracik.');
  newErdXml += createP('6. PROMOS ke ORDERS (Zero-or-One-to-Many / 0..1 : 0..N): Satu kupon promo dapat digunakan pada banyak transaksi yang memenuhi syarat belanja, dan bersifat opsional pada pesanan.');
  newErdXml += createP('7. ORDERS ke CHAT_MESSAGES (One-to-Many / 1 : 0..N): Satu sesi pesanan meja dapat menampung nol atau banyak riwayat obrolan tanya barista live.');

  // 6. REVISE SECTION 4.9: STRUKTUR TABEL (8 TABLES)
  console.log('Revising Section 4.9...');
  let newTblXml = createH2('Struktur Tabel', '1054', '_Toc9001054');
  newTblXml += createP('Struktur tabel basis data disusun berdasarkan entitas ERD ternormalisasi 3NF dan diimplementasikan pada basis data relasional PostgreSQL (Supabase) serta MySQL. Rincian delapan tabel disajikan pada Tabel 6 sampai Tabel 13.');

  newTblXml += createP('Tabel 6 Tabel Staff', 'BodyText', { bold: true, indent: false });
  newTblXml += createTable(
    ['No', 'Nama Field', 'Tipe Data', 'Keterangan'],
    [
      ['1', 'id', 'varchar(50)', 'Primary key; identitas unik akun staf/karyawan'],
      ['2', 'name', 'varchar(255)', 'Nama lengkap karyawan / barista'],
      ['3', 'email', 'varchar(255)', 'Email resmi akun staf (Unique Key)'],
      ['4', 'password_hash', 'varchar(255)', 'Hash enkripsi kata sandi staf'],
      ['5', 'role', 'varchar(100)', 'Hak akses peran operasional (admin/kasir/barista)'],
      ['6', 'phone', 'varchar(20)', 'Nomor telepon aktif staf'],
      ['7', 'created_at', 'timestamptz', 'Waktu pembuatan akun staf']
    ]
  );

  newTblXml += createP('Tabel 7 Tabel Tables (Meja Kedai)', 'BodyText', { bold: true, indent: false });
  newTblXml += createTable(
    ['No', 'Nama Field', 'Tipe Data', 'Keterangan'],
    [
      ['1', 'id', 'varchar(50)', 'Primary key; kode identitas meja fisik unik (cth: mb-01)'],
      ['2', 'table_number', 'varchar(20)', 'Nomor label tampilan meja di kedai (cth: 01, 18)'],
      ['3', 'floor', 'varchar(50)', 'Informasi lantai penempatan meja (Lantai 1 / Lantai 2)'],
      ['4', 'area', 'varchar(100)', 'Area penempatan meja (Indoor Utama / Outdoor / Bar)'],
      ['5', 'capacity', 'integer', 'Kapasitas jumlah kursi pelanggan pada meja'],
      ['6', 'qr_code_url', 'varchar(255)', 'Tautan URL pemindaian QR Code meja'],
      ['7', 'status', 'varchar(50)', 'Status okupansi meja (available / occupied / reserved)'],
      ['8', 'created_at', 'timestamptz', 'Waktu registrasi meja ke sistem']
    ]
  );

  newTblXml += createP('Tabel 8 Tabel Categories (Kategori Menu)', 'BodyText', { bold: true, indent: false });
  newTblXml += createTable(
    ['No', 'Nama Field', 'Tipe Data', 'Keterangan'],
    [
      ['1', 'id', 'varchar(50)', 'Primary key; kode unik kategori (cth: cat-coffee)'],
      ['2', 'name', 'varchar(100)', 'Nama kategori (Coffee, Non-Coffee, Snacks, Merchandise)'],
      ['3', 'description', 'text', 'Deskripsi penjelasan kelompok menu'],
      ['4', 'display_order', 'integer', 'Urutan penampilan tab kategori pada antarmuka pelanggan'],
      ['5', 'created_at', 'timestamptz', 'Waktu registrasi data kategori']
    ]
  );

  newTblXml += createP('Tabel 9 Tabel Menu Items (Katalog Hidangan)', 'BodyText', { bold: true, indent: false });
  newTblXml += createTable(
    ['No', 'Nama Field', 'Tipe Data', 'Keterangan'],
    [
      ['1', 'id', 'varchar(50)', 'Primary key; kode unik hidangan (cth: kopi-susu-senyap)'],
      ['2', 'category_id', 'varchar(50)', 'Foreign key; terhubung ke tabel categories(id)'],
      ['3', 'name', 'varchar(255)', 'Nama sajian hidangan kopi atau makanan'],
      ['4', 'price', 'integer', 'Harga satuan dasar produk (dalam Rupiah)'],
      ['5', 'image', 'text', 'Alamat direktori / URL foto produk hidangan'],
      ['6', 'description', 'text', 'Deskripsi cita rasa dan komposisi bahan hidangan'],
      ['7', 'temperature', 'varchar(50)', 'Opsi penyajian suhu minuman (Cold / Hot / Both)'],
      ['8', 'is_best_seller', 'boolean', 'Label penanda menu rekomendasi unggulan kedai'],
      ['9', 'is_available', 'boolean', 'Sakelar ketersediaan stok bahan hidangan di dapur'],
      ['10', 'created_at', 'timestamptz', 'Waktu pendaftaran menu ke katalog']
    ]
  );

  newTblXml += createP('Tabel 10 Tabel Orders (Header Transaksi Pesanan)', 'BodyText', { bold: true, indent: false });
  newTblXml += createTable(
    ['No', 'Nama Field', 'Tipe Data', 'Keterangan'],
    [
      ['1', 'id', 'varchar(100)', 'Primary key; UUID unik transaksi pesanan'],
      ['2', 'order_number', 'varchar(50)', 'Nomor nota pesanan resmi unik (cth: ORD-20261129-001)'],
      ['3', 'session_id', 'varchar(100)', 'Token sesi aktif pelanggan dari pemindaian meja'],
      ['4', 'table_id', 'varchar(50)', 'Foreign key; terhubung ke tabel tables(id)'],
      ['5', 'promo_id', 'varchar(50)', 'Foreign key; kupon voucher diskon (opsional/nullable)'],
      ['6', 'staff_id', 'varchar(50)', 'Foreign key; barista penanggung jawab racik (nullable)'],
      ['7', 'customer_name', 'varchar(100)', 'Nama pemesan yang duduk di meja'],
      ['8', 'subtotal', 'integer', 'Total akumulasi harga sebelum potongan dan pajak'],
      ['9', 'discount', 'integer', 'Nominal potongan harga dari kupon promo'],
      ['10', 'tax', 'integer', 'Pajak restoran PB1 (10% dari nilai subtotal)'],
      ['11', 'total', 'integer', 'Total akhir yang dibayarkan oleh pemesan'],
      ['12', 'payment_method', 'varchar(50)', 'Metode bayar (online via Midtrans / cashier tunai)'],
      ['13', 'payment_status', 'varchar(50)', 'Status pelunasan pembayaran (paid / pending)'],
      ['14', 'status', 'varchar(50)', 'Tahapan pesanan: received, preparing, ready, completed'],
      ['15', 'notes', 'text', 'Catatan instruksi umum pemesan di meja'],
      ['16', 'created_at', 'timestamptz', 'Waktu pesanan diterbitkan oleh sistem'],
      ['17', 'completed_at', 'timestamptz', 'Waktu pesanan selesai disajikan ke meja']
    ]
  );

  newTblXml += createP('Tabel 11 Tabel Order Items (Detail Item Pesanan / 3NF)', 'BodyText', { bold: true, indent: false });
  newTblXml += createTable(
    ['No', 'Nama Field', 'Tipe Data', 'Keterangan'],
    [
      ['1', 'id', 'varchar(100)', 'Primary key; pengenal baris rincian hidangan'],
      ['2', 'order_id', 'varchar(100)', 'Foreign key; terhubung ke tabel orders(id)'],
      ['3', 'menu_item_id', 'varchar(50)', 'Foreign key; terhubung ke tabel menu_items(id)'],
      ['4', 'quantity', 'integer', 'Jumlah porsi pesanan menu'],
      ['5', 'unit_price', 'integer', 'Harga satuan produk saat transaksi berlangsung'],
      ['6', 'item_total', 'integer', 'Total harga baris item (quantity * unit_price)'],
      ['7', 'size', 'varchar(50)', 'Varian ukuran porsi (Regular / Large)'],
      ['8', 'sugar_level', 'varchar(50)', 'Tingkat kemanisan (Normal / Less Sugar / No Sugar)'],
      ['9', 'ice_level', 'varchar(50)', 'Tingkat es (Normal Ice / Less Ice / No Ice)'],
      ['10', 'milk_type', 'varchar(50)', 'Varian susu (Fresh Milk / Oatmilk)'],
      ['11', 'special_notes', 'text', 'Catatan kustomisasi spesifik hidangan']
    ]
  );

  newTblXml += createP('Tabel 12 Tabel Promos (Voucher Promo Kedai)', 'BodyText', { bold: true, indent: false });
  newTblXml += createTable(
    ['No', 'Nama Field', 'Tipe Data', 'Keterangan'],
    [
      ['1', 'id', 'varchar(50)', 'Primary key; kode unik voucher promo'],
      ['2', 'code', 'varchar(50)', 'Kode kupon promo resmi (cth: SENYAPHEMAT, BARISTA10)'],
      ['3', 'discount_type', 'varchar(50)', 'Tipe diskon (percentage persen / fixed nominal)'],
      ['4', 'discount_amount', 'integer', 'Besaran nilai potongan harga'],
      ['5', 'min_order', 'integer', 'Syarat minimal nominal belanja transaksi'],
      ['6', 'is_active', 'boolean', 'Status keaktifan penggunaan kupon promo'],
      ['7', 'valid_until', 'timestamptz', 'Batas waktu kedaluwarsa kupon promo']
    ]
  );

  newTblXml += createP('Tabel 13 Tabel Chat Messages (Tanya Barista Live)', 'BodyText', { bold: true, indent: false });
  newTblXml += createTable(
    ['No', 'Nama Field', 'Tipe Data', 'Keterangan'],
    [
      ['1', 'id', 'varchar(100)', 'Primary key; pengenal pesan obrolan realtime'],
      ['2', 'order_id', 'varchar(100)', 'Foreign key; terhubung ke nomor sesi pesanan meja orders(id)'],
      ['3', 'sender', 'varchar(50)', 'Identitas pihak pengirim pesan (customer / barista)'],
      ['4', 'message', 'text', 'Isi teks pesan konsultasi menu atau komunikasi layanan meja'],
      ['5', 'sent_at', 'timestamptz', 'Waktu pengiriman pesan obrolan']
    ]
  );

  // 7. REVISE SECTION 4.10: WIREFRAME
  console.log('Revising Section 4.10...');
  let newWireXml = createH2('Wireframe', '1059', '_Toc9001059');
  newWireXml += createP('Wireframe dirancang dengan pendekatan mobile-first responsif karena sebagian besar pelanggan kedai kopi mengakses menu langsung melalui smartphone masing-masing setelah memindai barcode QR pada meja. Rancangan wireframe mencakup delapan antarmuka inti alur pemesanan kedai:');
  newWireXml += createP('1. Scan Required Screen: Layar panduan awal yang mewajibkan pelanggan memindai QR code meja fisik kedai untuk mencegah akses pemesanan liar.');
  newWireXml += createP('2. Menu Screen: Katalog hidangan kopi dan kudapan interaktif yang dilengkapi pencarian instan dan tab filter kategori.');
  newWireXml += createP('3. Customization Modal: Pop-up pemilihan varian suhu, takaran gula, tingkat es, opsi susu, dan catatan racikan khusus.');
  newWireXml += createP('4. Cart Review Screen: Ringkasan belanja keranjang pesanan, nama pemesan, dan form kupon promo diskon.');
  newWireXml += createP('5. Payment Screen: Antarmuka pemilihan kanal pembayaran (Midtrans QRIS otomatis atau setor tunai di kasir).');
  newWireXml += createP('6. Brew Tracker Screen: Layar pemantauan tahapan seduh kopi secara realtime yang terhubung ke dapur barista.');
  newWireXml += createP('7. Order Completed Screen: Tampilan penyelesaian pesanan yang dilengkapi tombol unduh struk digital PDF dan hitung mundur reset otomatis 30 detik.');
  newWireXml += createP('8. Dashboard KDS Barista & Admin: Antarmuka kasir dan barista untuk memproses antrean pesanan masuk secara realtime dan manajemen operasional meja.');
  newWireXml += createCaption('Wireframe Alur Antarmuka Pemesanan Kopi Nya’pa', '7');

  // 8. REVISE BAB 6: PENUTUP
  console.log('Revising Bab 6...');
  let newBab6Xml = `<w:p><w:pPr><w:pStyle w:val="Heading1"/><w:spacing w:line="360" w:lineRule="auto"/></w:pPr><w:bookmarkStart w:id="1078" w:name="_Toc9001078"/><w:r><w:t>Penutup</w:t></w:r><w:bookmarkEnd w:id="1078"/></w:p>`;
  newBab6Xml += createP('6.1 Kesimpulan', 'BodyText', { bold: true, indent: false });
  newBab6Xml += createP('Berdasarkan pelaksanaan Project Based Learning (PjBL) Konsentrasi Keahlian Rekayasa Perangkat Lunak SMK Negeri 4 Malang, dapat disimpulkan bahwa sistem aplikasi web "Kopi Nya’pa" berhasil dirancang dan dikembangkan sebagai solusi digitalisasi kasir dan pemesanan mandiri kedai kopi modern:');
  newBab6Xml += createP('1. Perancangan sistem disusun secara komprehensif dan terstruktur melalui Product Requirements Document (PRD), Business Model Canvas, 10 kebutuhan fungsional dan 8 kebutuhan non fungsional, 3 activity diagram berbasis swimlane, serta Entity Relationship Diagram (ERD) model relasional Crow’s Foot yang memenuhi standar Normalisasi Bentuk Ketiga (3NF) dengan 8 entitas data.');
  newBab6Xml += createP('2. Implementasi antarmuka front-end responsif berbasis Next.js 15, React 19, TypeScript, dan Tailwind CSS 4 memberikan pengalaman pemesanan mandiri yang cepat tanpa perlu login akun pelanggan, mendukung pemilihan varian racikan kopi, serta penyajian langsung ke meja (table service) secara gratis.');
  newBab6Xml += createP('3. Integrasi basis data Supabase PostgreSQL dengan saluran WebSocket Supabase Realtime berhasil menghubungkan pemesanan pelanggan dengan antarmuka Kitchen Display System (KDS) Barista secara instan dan tanpa jeda.');
  newBab6Xml += createP('4. Fitur keamanan siklus hidup sesi meja (table session reset) dengan hitung mundur otomatis 30 detik dan opsi penyelesaian instan berhasil diimplementasikan untuk menjamin privasi dan integritas data meja, sehingga pelanggan berikutnya tidak dapat menyalahgunakan riwayat transaksi sebelumnya.');
  newBab6Xml += createP('5. Integrasi payment gateway Midtrans Snap API dan opsi pembayaran tunai kasir memberikan fleksibilitas transaksi digital yang aman, otomatis, dan akuntabel.');

  newBab6Xml += createP('6.2 Saran', 'BodyText', { bold: true, indent: false });
  newBab6Xml += createP('Untuk pengembangan dan penyempurnaan sistem Kopi Nya’pa pada fase berikutnya, disarankan beberapa hal berikut:');
  newBab6Xml += createP('1. Integrasi Perangkat Cetak Struk Bluetooth Thermal POS pada meja kasir untuk pencetakan nota fisik instan selain struk digital PDF.');
  newBab6Xml += createP('2. Penerapan Analitik Prediktif Kebutuhan Stok Bahan Baku Kopi berbasis kecerdasan buatan (Machine Learning) berdasarkan pola histori transaksi harian.');
  newBab6Xml += createP('3. Fitur Program Loyalitas Pelanggan (Loyalty Points) berbasis nomor WhatsApp tanpa memerlukan registrasi akun yang rumit.');
  newBab6Xml += createP('4. Pengujian Beban Konkurensi (Load Testing) pada jam sibuk kedai (peak hours) untuk mengukur ketahanan koneksi WebSocket Supabase Realtime secara massal.');

  // 9. REVISE PROFIL PENULIS
  console.log('Revising Profil Penulis...');
  let newProfilXml = `<w:p><w:pPr><w:pStyle w:val="DefaultHeading"/><w:spacing w:line="360" w:lineRule="auto"/></w:pPr><w:bookmarkStart w:id="1086" w:name="_Toc9001086"/><w:r><w:t>Profil Penulis</w:t></w:r><w:bookmarkEnd w:id="1086"/></w:p>`;
  newProfilXml += createP('Penulis bernama El Nino Manggala Sakhiy dengan NIS 25520/02029.0411. Penulis merupakan peserta didik kelas XI Program Keahlian Rekayasa Perangkat Lunak (RPL) A dengan nomor absen 11 di SMK Negeri 4 Kota Malang (Grafika). Penulis memiliki dedikasi dan minat mendalam di bidang pengembangan perangkat lunak, khususnya rekayasa aplikasi web modern (full-stack web development), perancangan arsitektur basis data relasional, dan desain antarmuka pengguna (UI/UX).');
  newProfilXml += createP('Selama menempuh pendidikan di SMK Negeri 4 Malang, penulis aktif mengikuti kegiatan pembelajaran berbasis proyek (Project Based Learning) yang bertujuan menumbuhkan etos kerja profesional dan kecakapan teknis sesuai standar industri perangkat lunak. Proyek yang diselesaikan pada semester ganjil tahun ajaran 2026/2027 adalah "Kopi Nya’pa", website kasir dan pemesanan kedai kopi berbasis Next.js, Supabase Realtime, dan Midtrans.');
  newProfilXml += createP('Melalui pelaksanaan proyek ini, penulis memperoleh kompetensi nyata dalam menganalisis kebutuhan sistem, merancang pemodelan UML dan ERD ternormalisasi 3NF, membangun API terintegrasi, serta menguji keandalan sistem.');
  newProfilXml += createP('Penulis berharap ilmu, keterampilan, dan pengalaman yang diperoleh selama masa studi di SMK Negeri 4 Malang dapat menjadi fondasi kuat untuk melanjutkan pendidikan ke jenjang perguruan tinggi maupun berkarier profesional di industri teknologi informasi nasional.');

  // APPLY REPLACEMENTS
  const profilStart = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1086" w:name="_Toc9001086"/>'));
  const bodyEnd = content.indexOf('</w:body>');
  content = content.slice(0, profilStart) + newProfilXml + content.slice(bodyEnd);

  const curBab6 = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1078" w:name="_Toc9001078"/>'));
  const curProf = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1086" w:name="_Toc9001086"/>'));
  content = content.slice(0, curBab6) + newBab6Xml + content.slice(curProf);

  const curWire = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1059" w:name="_Toc9001059"/>'));
  const curBab5 = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1068" w:name="_Toc9001068"/>'));
  content = content.slice(0, curWire) + newWireXml + content.slice(curBab5);

  const curTbl = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1054" w:name="_Toc9001054"/>'));
  const curWireAfter = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1059" w:name="_Toc9001059"/>'));
  content = content.slice(0, curTbl) + newTblXml + content.slice(curWireAfter);

  const curErd = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1052" w:name="_Toc9001052"/>'));
  const curTblAfter = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1054" w:name="_Toc9001054"/>'));
  content = content.slice(0, curErd) + newErdXml + content.slice(curTblAfter);

  const curAct = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1043" w:name="_Toc9001043"/>'));
  const curErdAfter = content.lastIndexOf('<w:p', content.indexOf('<w:bookmarkStart w:id="1052" w:name="_Toc9001052"/>'));
  content = content.slice(0, curAct) + newActXml + content.slice(curErdAfter);

  // Clean placeholders
  content = content.replace(/\[Catatan penyusun:[^\]]+\]/g, '');

  console.log('Writing final revised document.xml...');
  fs.writeFileSync(docPath, content, 'utf8');
  console.log('COMPLETE! Document XML has been successfully updated with no AI artifacts!');
}

main();
