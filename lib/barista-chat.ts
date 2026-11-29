'use client';

export interface ChatThreadMessage {
  id: string;
  sender: 'customer' | 'barista';
  senderName?: string; // e.g. "Barista Arya (Manual)" or "Barista Bot (Otomatis)"
  isAutoReply?: boolean;
  text: string;
  time: string;
  timestamp: number;
}

export interface ChatThread {
  tableId: string;
  tableName: string;
  floor?: string;
  customerName?: string;
  orderNumber?: string;
  messages: ChatThreadMessage[];
  unreadAdminCount: number;
  unreadCustomerCount: number;
  isAutoReplyEnabled: boolean; // Mode Otomatis vs Mode Manual
  lastUpdated: number;
}

export type ChatEventType =
  | 'CUSTOMER_MESSAGE'
  | 'BARISTA_MANUAL_MESSAGE'
  | 'BARISTA_AUTO_MESSAGE'
  | 'AUTO_REPLY_TOGGLED'
  | 'THREAD_UPDATED';

export interface ChatEvent {
  type: ChatEventType;
  tableId: string;
  thread: ChatThread;
  message?: ChatThreadMessage;
}

const STORAGE_KEY = 'senyap_kopi_chat_threads_v3';
const GLOBAL_AUTO_KEY = 'senyap_kopi_global_auto_reply';
const BROADCAST_CHANNEL_NAME = 'senyap_barista_chat_channel';

// Utility to remove all emojis, pictographs, symbols and variation selectors
export function stripEmojis(str: string): string {
  if (!str) return '';
  return str
    .replace(/(?:\p{Extended_Pictographic}|\p{Emoji_Presentation})[\uFE00-\uFE0F\u200D\u{E0020}-\u{E007F}]*[\p{Extended_Pictographic}\p{Emoji_Presentation}]*/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

// Default initial seeds for realistic preview in admin
const DEFAULT_INITIAL_THREADS: ChatThread[] = [
  {
    tableId: 't-09',
    tableName: 'Meja 09 · Taman Bambu',
    floor: 'Area Utama',
    customerName: 'Bpk. Hendra',
    orderNumber: '#SK-8435',
    unreadAdminCount: 1,
    unreadCustomerCount: 0,
    isAutoReplyEnabled: true,
    lastUpdated: Date.now() - 1000 * 60 * 3,
    messages: [
      {
        id: 'msg-seed-1',
        sender: 'barista',
        senderName: 'Barista Arya',
        isAutoReply: true,
        text: 'Halo kak! Selamat datang di Kopi Nyapa. Pesanan Cold Drip Reserve untuk Meja 09 sedang disiapkan. Ada yang bisa kami bantu?',
        time: '16:40',
        timestamp: Date.now() - 1000 * 60 * 10,
      },
      {
        id: 'msg-seed-2',
        sender: 'customer',
        text: 'Halo mas, es batunya minta dipisah di gelas terpisah ya mas.',
        time: '16:42',
        timestamp: Date.now() - 1000 * 60 * 8,
      },
      {
        id: 'msg-seed-3',
        sender: 'barista',
        senderName: 'Barista Arya (Manual)',
        isAutoReply: false,
        text: 'Siap Pak Hendra, es batu sudah kami siapkan di tumbler terpisah. Segera kami antarkan.',
        time: '16:43',
        timestamp: Date.now() - 1000 * 60 * 7,
      },
      {
        id: 'msg-seed-4',
        sender: 'customer',
        text: 'Bisa minta air putih hangat satu gelas juga ya mas?',
        time: '16:46',
        timestamp: Date.now() - 1000 * 60 * 3,
      },
    ],
  },
  {
    tableId: 't-04',
    tableName: 'Meja 04 · Zen Paviliun',
    floor: 'Lantai 2',
    customerName: 'Ibu Maya',
    orderNumber: '#SK-8431',
    unreadAdminCount: 0,
    unreadCustomerCount: 0,
    isAutoReplyEnabled: true,
    lastUpdated: Date.now() - 1000 * 60 * 15,
    messages: [
      {
        id: 'msg-seed-5',
        sender: 'customer',
        text: 'Password wifi di paviliun lantai 2 apa ya kak?',
        time: '16:25',
        timestamp: Date.now() - 1000 * 60 * 25,
      },
      {
        id: 'msg-seed-6',
        sender: 'barista',
        senderName: 'Barista Bot (Otomatis)',
        isAutoReply: true,
        text: 'SSID: SENYAP-WABI-GUEST dengan kata sandi: ketenangansenjap. Selamat beraktivitas dengan nyaman ya kak!',
        time: '16:25',
        timestamp: Date.now() - 1000 * 60 * 25,
      },
    ],
  },
  {
    tableId: 't-02',
    tableName: 'Meja 02 · Selasar Timur',
    floor: 'Area Terbuka',
    customerName: 'Sdr. Kevin',
    orderNumber: '#SK-8437',
    unreadAdminCount: 0,
    unreadCustomerCount: 0,
    isAutoReplyEnabled: false, // Sedang mode manual
    lastUpdated: Date.now() - 1000 * 60 * 40,
    messages: [
      {
        id: 'msg-seed-7',
        sender: 'customer',
        text: 'Kopi Flat White nya minta seduhan double ristretto jangan terlalu manis ya.',
        time: '16:00',
        timestamp: Date.now() - 1000 * 60 * 45,
      },
      {
        id: 'msg-seed-8',
        sender: 'barista',
        senderName: 'Barista Arya (Manual)',
        isAutoReply: false,
        text: 'Baik Mas Kevin, Flat White tanpa gula tambahan kami racik dengan rasio susu seimbang.',
        time: '16:02',
        timestamp: Date.now() - 1000 * 60 * 43,
      },
    ],
  },
];

// Helper to get all threads from LocalStorage
export function getAllChatThreads(): ChatThread[] {
  if (typeof window === 'undefined') return DEFAULT_INITIAL_THREADS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Migrate from v2 if available, stripping all emojis
      const v2 = localStorage.getItem('senyap_kopi_chat_threads_v2');
      if (v2) {
        try {
          const parsedV2 = JSON.parse(v2);
          if (Array.isArray(parsedV2) && parsedV2.length > 0) {
            const sanitized = parsedV2.map((t: ChatThread) => ({
              ...t,
              messages: t.messages.map((m: ChatThreadMessage) => ({
                ...m,
                text: stripEmojis(m.text),
              })),
            }));
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
            return sanitized;
          }
        } catch {}
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_INITIAL_THREADS));
      return DEFAULT_INITIAL_THREADS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((t: ChatThread) => ({
        ...t,
        messages: t.messages.map((m: ChatThreadMessage) => ({
          ...m,
          text: stripEmojis(m.text),
        })),
      }));
    }
    return DEFAULT_INITIAL_THREADS;
  } catch {
    return DEFAULT_INITIAL_THREADS;
  }
}

// Helper to save all threads to LocalStorage
export function saveChatThreads(threads: ChatThread[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
  } catch {}
}

// Get or create a thread for a specific table
export function getOrCreateThread(
  tableId: string,
  tableName: string,
  meta?: { customerName?: string; orderNumber?: string; floor?: string }
): ChatThread {
  const threads = getAllChatThreads();
  const existing = threads.find((t) => t.tableId === tableId || t.tableName === tableName);
  if (existing) {
    if (meta?.orderNumber && !existing.orderNumber) existing.orderNumber = meta.orderNumber;
    if (meta?.customerName && !existing.customerName) existing.customerName = meta.customerName;
    if (meta?.floor && !existing.floor) existing.floor = meta.floor;
    return existing;
  }

  const newThread: ChatThread = {
    tableId: tableId || `t-${Date.now()}`,
    tableName: tableName || 'Meja Kedai',
    floor: meta?.floor || 'Area Utama',
    customerName: meta?.customerName || 'Tamu Kedai',
    orderNumber: meta?.orderNumber,
    unreadAdminCount: 0,
    unreadCustomerCount: 0,
    isAutoReplyEnabled: isGlobalAutoReplyEnabled(),
    lastUpdated: Date.now(),
    messages: [
      {
        id: `m-init-${Date.now()}`,
        sender: 'barista',
        senderName: 'Barista Arya',
        isAutoReply: true,
        text: `Halo kak! Selamat datang di Kopi Nyapa. Saya Barista yang siap menemani waktu tenang kakak di ${tableName}. Ada yang ingin ditanyakan seputar menu, racikan seduh, atau fasilitas kedai?`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        timestamp: Date.now(),
      },
    ],
  };

  threads.unshift(newThread);
  saveChatThreads(threads);
  broadcastChatEvent({ type: 'THREAD_UPDATED', tableId: newThread.tableId, thread: newThread });
  return newThread;
}

// Global auto-reply status
export function isGlobalAutoReplyEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const val = localStorage.getItem(GLOBAL_AUTO_KEY);
  return val === null ? true : val === 'true';
}

export function setGlobalAutoReplyEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GLOBAL_AUTO_KEY, String(enabled));
}

// Toggle auto-reply for a single thread
export function toggleThreadAutoReply(tableId: string, enabled: boolean): ChatThread | null {
  const threads = getAllChatThreads();
  const idx = threads.findIndex((t) => t.tableId === tableId);
  if (idx === -1) return null;

  threads[idx].isAutoReplyEnabled = enabled;
  threads[idx].lastUpdated = Date.now();
  saveChatThreads(threads);

  broadcastChatEvent({
    type: 'AUTO_REPLY_TOGGLED',
    tableId,
    thread: threads[idx],
  });

  return threads[idx];
}

// Customer sends message
export function sendCustomerMessage(
  tableId: string,
  tableName: string,
  text: string,
  meta?: { customerName?: string; orderNumber?: string; floor?: string }
): { thread: ChatThread; userMsg: ChatThreadMessage; autoReplyPromise?: Promise<ChatThreadMessage | null> } {
  const threads = getAllChatThreads();
  let threadIndex = threads.findIndex((t) => t.tableId === tableId || t.tableName === tableName);

  let currentThread: ChatThread;
  if (threadIndex === -1) {
    currentThread = getOrCreateThread(tableId, tableName, meta);
    threads.unshift(currentThread);
    threadIndex = 0;
  } else {
    currentThread = threads[threadIndex];
  }

  const now = new Date();
  const userMsg: ChatThreadMessage = {
    id: `msg-c-${Date.now()}`,
    sender: 'customer',
    text: stripEmojis(text),
    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    timestamp: Date.now(),
  };

  currentThread.messages.push(userMsg);
  currentThread.unreadAdminCount += 1;
  currentThread.lastUpdated = Date.now();
  if (meta?.orderNumber) currentThread.orderNumber = meta.orderNumber;
  if (meta?.customerName) currentThread.customerName = meta.customerName;

  threads.splice(threadIndex, 1);
  threads.unshift(currentThread);
  saveChatThreads(threads);

  broadcastChatEvent({
    type: 'CUSTOMER_MESSAGE',
    tableId: currentThread.tableId,
    thread: currentThread,
    message: userMsg,
  });

  // If auto-reply is ON for this thread (or globally enabled)
  let autoReplyPromise: Promise<ChatThreadMessage | null> | undefined;
  if (currentThread.isAutoReplyEnabled) {
    const answer = generateBaristaAnswer(text, currentThread.tableName, currentThread.orderNumber);
    const delay = Math.min(1400, Math.max(750, text.length * 20));

    autoReplyPromise = new Promise((resolve) => {
      setTimeout(() => {
        // Re-check if thread still has auto-reply enabled
        const refreshedThreads = getAllChatThreads();
        const activeIdx = refreshedThreads.findIndex((t) => t.tableId === currentThread.tableId);
        if (activeIdx !== -1 && !refreshedThreads[activeIdx].isAutoReplyEnabled) {
          resolve(null);
          return;
        }

        const autoMsg: ChatThreadMessage = {
          id: `msg-b-auto-${Date.now()}`,
          sender: 'barista',
          senderName: 'Barista Bot (Otomatis)',
          isAutoReply: true,
          text: stripEmojis(answer),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          timestamp: Date.now(),
        };

        const targetThread = activeIdx !== -1 ? refreshedThreads[activeIdx] : currentThread;
        targetThread.messages.push(autoMsg);
        targetThread.unreadCustomerCount += 1;
        targetThread.lastUpdated = Date.now();

        if (activeIdx !== -1) {
          refreshedThreads.splice(activeIdx, 1);
          refreshedThreads.unshift(targetThread);
          saveChatThreads(refreshedThreads);
        }

        broadcastChatEvent({
          type: 'BARISTA_AUTO_MESSAGE',
          tableId: targetThread.tableId,
          thread: targetThread,
          message: autoMsg,
        });

        resolve(autoMsg);
      }, delay);
    });
  }

  return { thread: currentThread, userMsg, autoReplyPromise };
}

// Barista sends manual message from admin
export function sendBaristaManualMessage(
  tableId: string,
  text: string,
  baristaName: string = 'Barista Arya'
): { thread: ChatThread; baristaMsg: ChatThreadMessage } | null {
  const threads = getAllChatThreads();
  const threadIndex = threads.findIndex((t) => t.tableId === tableId);
  if (threadIndex === -1) return null;

  const currentThread = threads[threadIndex];
  const now = new Date();
  const baristaMsg: ChatThreadMessage = {
    id: `msg-b-manual-${Date.now()}`,
    sender: 'barista',
    senderName: `${baristaName} (Manual)`,
    isAutoReply: false,
    text: stripEmojis(text),
    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    timestamp: Date.now(),
  };

  currentThread.messages.push(baristaMsg);
  currentThread.unreadCustomerCount += 1;
  currentThread.lastUpdated = Date.now();

  threads.splice(threadIndex, 1);
  threads.unshift(currentThread);
  saveChatThreads(threads);

  broadcastChatEvent({
    type: 'BARISTA_MANUAL_MESSAGE',
    tableId: currentThread.tableId,
    thread: currentThread,
    message: baristaMsg,
  });

  return { thread: currentThread, baristaMsg };
}

// Mark thread read
export function markThreadAsReadByAdmin(tableId: string): void {
  const threads = getAllChatThreads();
  const thread = threads.find((t) => t.tableId === tableId);
  if (!thread || thread.unreadAdminCount === 0) return;

  thread.unreadAdminCount = 0;
  saveChatThreads(threads);
  broadcastChatEvent({ type: 'THREAD_UPDATED', tableId, thread });
}

export function markThreadAsReadByCustomer(tableId: string): void {
  const threads = getAllChatThreads();
  const thread = threads.find((t) => t.tableId === tableId);
  if (!thread || thread.unreadCustomerCount === 0) return;

  thread.unreadCustomerCount = 0;
  saveChatThreads(threads);
  broadcastChatEvent({ type: 'THREAD_UPDATED', tableId, thread });
}

// Broadcast event to other tabs
function broadcastChatEvent(event: ChatEvent) {
  if (typeof window === 'undefined') return;

  // 1. BroadcastChannel API
  if ('BroadcastChannel' in window) {
    try {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.postMessage(event);
      bc.close();
    } catch {}
  }

  // 2. CustomEvent on window for same-tab components
  window.dispatchEvent(new CustomEvent('senyap_barista_chat_event', { detail: event }));

  // 3. Storage event trigger via a ping key
  try {
    localStorage.setItem(
      'senyap_kopi_chat_ping',
      JSON.stringify({ event: event.type, tableId: event.tableId, t: Date.now() })
    );
  } catch {}
}

// Subscribe to chat events across components and tabs
export function subscribeToChatEvents(handler: (event: ChatEvent) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  let bc: BroadcastChannel | null = null;
  if ('BroadcastChannel' in window) {
    try {
      bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.onmessage = (e) => {
        if (e.data) handler(e.data);
      };
    } catch {}
  }

  const customHandler = (e: any) => {
    if (e.detail) handler(e.detail);
  };
  window.addEventListener('senyap_barista_chat_event', customHandler);

  const storageHandler = (e: StorageEvent) => {
    if (e.key === 'senyap_kopi_chat_ping' && e.newValue) {
      try {
        const { tableId } = JSON.parse(e.newValue);
        const threads = getAllChatThreads();
        const thread = threads.find((t) => t.tableId === tableId);
        if (thread) {
          handler({ type: 'THREAD_UPDATED', tableId, thread });
        }
      } catch {}
    }
  };
  window.addEventListener('storage', storageHandler);

  return () => {
    if (bc) bc.close();
    window.removeEventListener('senyap_barista_chat_event', customHandler);
    window.removeEventListener('storage', storageHandler);
  };
}

// Barista intelligent response knowledge engine
export function generateBaristaAnswer(rawQuery: string, tableName: string = 'Meja Anda', orderNumber?: string): string {
  const q = rawQuery.toLowerCase();

  // 1. Rekomendasi Menu / Favorit / Best Seller
  if (
    q.includes('rekomendasi') ||
    q.includes('favorit') ||
    q.includes('best seller') ||
    q.includes('bestseller') ||
    q.includes('paling laku') ||
    q.includes('signature') ||
    q.includes('spesial')
  ) {
    return `Halo kak! Signature terfavorit kami adalah:
1. **Senyap Cold Drip Reserve** — Ekstraksi tetes lambat 12 jam dengan karakter rasa winey, fermentasi manis alami, dan sangat lembut di tenggorokan.
2. **Aren Latte (Ice)** — Perpaduan espresso house blend dengan susu segar dan gula aren organik khas lokal yang gurih wangi.
3. **Iced Kyoto Matcha Latte** — Matcha murni grade seremonial dari Kyoto dengan pilihan susu oat.
Untuk manual brew, kami sarankan **Ethiopia Yirgacheffe** dengan seduhan V60 (aroma melati floral & citrus)!`;
  }

  // 2. Kopi Tidak Pahit / Manis / Creamy / Susu / Oatmilk
  if (
    q.includes('pahit') ||
    q.includes('manis') ||
    q.includes('creamy') ||
    q.includes('susu') ||
    q.includes('oat') ||
    q.includes('lembut') ||
    q.includes('ringan')
  ) {
    return `Bagi yang menyukai rasa kopi lembut, manis, dan tidak pahit pekat, pilihan terbaiknya adalah:
• **Aren Latte** — Manis gurih seimbang, tidak getir di lidah.
• **Cortado / Flat White** — Rasio susu steamed hangat yang menyelimuti rasa espresso.
• **Iced Kyoto Matcha Latte** — Manis menenangkan tanpa rasa pahit kopi.
*Tips Barista:* Kakak bisa memilih opsi **Swap Oat Milk** dan request level gula **Less Sugar 50% atau 25%** saat memilih menu agar pas dengan selera kakak!`;
  }

  // 3. Kopi Kuat / Strong / Melek / Anti Ngantuk
  if (
    q.includes('kuat') ||
    q.includes('strong') ||
    q.includes('pekat') ||
    q.includes('melek') ||
    q.includes('ngantuk') ||
    q.includes('espresso') ||
    q.includes('ristretto')
  ) {
    return `Untuk rasa kopi yang pekat dan bikin mata segar bertenaga:
• **Flat White Double Ristretto** — Ekstraksi pendek intensitas tinggi dengan body tebal dan kafein mantap.
• **Americano Double Shot** — Kopi murni tanpa gula yang jernih dan tegas.
• **Toraja Sapan Manual Brew** — Seduhan pour over dengan karakter herbal spice dan aftertaste cokelat hitam tebal. Mau kami buatkan agak pekat seduhannya kak?`;
  }

  // 4. Ramah Lambung / Asam Lambung / Maag / GERD
  if (
    q.includes('lambung') ||
    q.includes('maag') ||
    q.includes('gerd') ||
    q.includes('asam lambung') ||
    q.includes('perut') ||
    q.includes('mules')
  ) {
    return `Tenang kak, bagi yang memiliki asam lambung sensitif:
• **Senyap Cold Drip Reserve** atau **Cold Brew Black** diekstraksi menggunakan air dingin selama 12 jam, sehingga tingkat keasamannya 65% lebih rendah dibanding kopi seduhan panas biasa, sangat bersahabat untuk lambung.
• Alternatif non-kopi segar kami punya **Senyap Cascara Tonic** (dari kulit ceri kopi kaya antioksidan) atau **Kyoto Matcha Latte**. Pastikan juga lambung sudah terisi sedikit camilan ya kak!`;
  }

  // 5. Asal Biji Kopi / Beans / Single Origin / Roasting
  if (
    q.includes('biji kopi') ||
    q.includes('biji') ||
    q.includes('beans') ||
    q.includes('origin') ||
    q.includes('gayo') ||
    q.includes('flores') ||
    q.includes('toraja') ||
    q.includes('ethiopia') ||
    q.includes('arabika') ||
    q.includes('robusta') ||
    q.includes('sangrai') ||
    q.includes('roasting')
  ) {
    return `Kopi Nyapa menyajikan 100% biji kopi Specialty Grade pilihan:
• **Aceh Gayo Wine (Arabika)**: Fermentasi khusus dengan karakter winey, plum, dan aroma manis rempah.
• **Flores Bajawa (Arabika)**: Catatan karamel, kacang panggang, dan body lembut seimbang.
• **Toraja Sapan (Arabika)**: Dark chocolate, aroma rempah herbal khas dataran tinggi Sulawesi.
• **Ethiopia Yirgacheffe (Arabika)**: Floral jasmine, bergamot citrus, dan aftertaste teh hitam.
Semua kami sangrai di profil *Light-to-Medium Roast* agar karakter terroir aslinya terjaga sempurna!`;
  }

  // 6. Metode Seduh Manual / V60 / Kalita / Drip
  if (
    q.includes('v60') ||
    q.includes('manual brew') ||
    q.includes('seduh manual') ||
    q.includes('kalita') ||
    q.includes('hario') ||
    q.includes('filter') ||
    q.includes('aeropress') ||
    q.includes('cold drip')
  ) {
    return `Di bar seduh Kopi Nyapa, kami menyediakan beberapa instrumen ekstraksi:
• **Kalita Wave 185**: Memberikan ekstraksi rata dan body seduhan yang bersih jernih.
• **Hario Switch (Immersion/Percolation)**: Menonjolkan rasa manis buah dan aroma maksimal.
• **Slow Cold Drip Tower**: Diteteskan tetes per tetes selama 12 jam di suhu sejuk.
Kakak juga bisa request rasio air (contoh 1:15 atau 1:16) serta suhu seduhan saat kami racik ya!`;
  }

  // 7. Menu Pastry / Makanan / Cemilan
  if (
    q.includes('pastry') ||
    q.includes('cemilan') ||
    q.includes('snack') ||
    q.includes('makan') ||
    q.includes('croissant') ||
    q.includes('roti') ||
    q.includes('kue') ||
    q.includes('canele') ||
    q.includes('lapar')
  ) {
    return `Untuk teman ngopi santai di meja, kami memiliki aneka artisan pastry:
• **Almond Croissant Panggang** — Renyah keemasan dengan isian krim almond lembut.
• **Canelé de Bordeaux (2 pcs)** — Karamel vanilla rum renyah di luar, empuk legit di dalam.
• **Sourdough Toast & Smoked Honey Butter** — Roti sourdough segar dengan mentega madu asap gurih.
• **Cinnamon Roll Wabi-Sabi** — Aroma kayu manis hangat yang pas dinikmati bersama kopi pour-over.
Semua pastry bisa kami hangatkan kembali di oven sebelum diantar ke meja kakak!`;
  }

  // 8. Wi-Fi / Sandi / Internet
  if (
    q.includes('wifi') ||
    q.includes('wi-fi') ||
    q.includes('internet') ||
    q.includes('password') ||
    q.includes('sandi') ||
    q.includes('hotspot')
  ) {
    return `Berikut detail akses internet Wi-Fi Kopi Nyapa:
• **Nama Wi-Fi (SSID)**: \`SENYAP-WABI-GUEST\`
• **Kata Sandi**: \`ketenangansenjap\`
Koneksi berkecepatan 100 Mbps dengan jangkauan merata di seluruh area meja (indoor, paviliun, hingga taman luar). Selamat berselancar dengan tenang kak!`;
  }

  // 9. Colokan Listrik / Charger / Stopkontak
  if (
    q.includes('colokan') ||
    q.includes('listrik') ||
    q.includes('stopkontak') ||
    q.includes('charger') ||
    q.includes('ngecas') ||
    q.includes('baterai')
  ) {
    return `Colokan listrik tersedia melimpah di Kopi Nyapa kak:
• Di bawah setiap meja panjang selasar timur.
• Di samping dinding area paviliun bambu dan mezanin Lantai 2.
• Di area ${tableName}, terdapat stopkontak di dekat partisi kayu samping. Jika butuh kabel roll tambahan, tim floor runner kami siap membawakan ke meja!`;
  }

  // 10. Toilet & Musholla
  if (
    q.includes('toilet') ||
    q.includes('wc') ||
    q.includes('kamar mandi') ||
    q.includes('musholla') ||
    q.includes('mushola') ||
    q.includes('sholat') ||
    q.includes('solat') ||
    q.includes('wudhu') ||
    q.includes('ibadah')
  ) {
    return `Fasilitas ibadah & kebersihan kami:
• **Toilet & Musholla** berada di Lantai 1 sebelah timur, melewati lorong selasar dekat taman kolam ikan koi.
• Di dalam musholla sudah dilengkapi AC, sarung & mukena bersih yang selalu dicuci wangi, serta area wudhu terpisah yang nyaman.`;
  }

  // 11. Area Merokok / Smoking Area
  if (
    q.includes('smoking') ||
    q.includes('merokok') ||
    q.includes('rokok') ||
    q.includes('vape') ||
    q.includes('asbak') ||
    q.includes('outdoor')
  ) {
    return `Untuk area merokok (smoking area), kakak bisa menempati area outdoor **Zen Garden** dan selasar teras luar. Udaranya sejuk terbuka dengan pemandangan tanaman hijau. Asbak bersih segera kami sediakan jika kakak membutuhkannya!`;
  }

  // 12. Jam Buka & Operasional & Alamat
  if (
    q.includes('jam') ||
    q.includes('buka') ||
    q.includes('tutup') ||
    q.includes('operasional') ||
    q.includes('alamat') ||
    q.includes('lokasi') ||
    q.includes('jalan')
  ) {
    return `Informasi Kopi Nyapa:
• **Jam Operasional**: Setiap hari, pukul **08:00 - 22:00 WIB**.
• **Lokasi**: Jl. Senyap Ketenangan No. 04, kawasan taman hijau wabi-sabi.
Momen paling tenang untuk membaca buku atau WFC adalah di pagi hari (08:00 - 11:30) dan saat matahari senja!`;
  }

  // 13. Pelayanan di Meja: Air Putih / Es Batu / Tisu / Sedotan / Bersihkan Meja
  if (q.includes('air') || q.includes('minum')) {
    return `Baik kak, segelas air putih hangat/segar segera diantarkan oleh tim runner kami langsung ke ${tableName}. Tetap rileks dan nikmati waktu kakak ya!`;
  }
  if (q.includes('es') || q.includes('batu') || q.includes('gelas')) {
    return `Siap kak! Tambahan es batu kristal di gelas terpisah segera kami siapkan dan antarkan ke ${tableName}.`;
  }
  if (q.includes('tisu') || q.includes('sedotan') || q.includes('sendok') || q.includes('garpu')) {
    return `Siap kak, tisu dan sedotan ramah lingkungan segera meluncur ke ${tableName}.`;
  }
  if (q.includes('bersih') || q.includes('kotor') || q.includes('lap') || q.includes('tumpah')) {
    return `Baik kak, staf floor runner kami segera menuju ${tableName} untuk merapikan dan membersihkan meja agar kakak semakin nyaman. Mohon ditunggu sekejap ya!`;
  }

  // 14. Struk, Nota, Pembayaran & Kasir
  if (
    q.includes('struk') ||
    q.includes('nota') ||
    q.includes('bill') ||
    q.includes('bon') ||
    q.includes('bayar') ||
    q.includes('qris') ||
    q.includes('kasir') ||
    q.includes('pdf')
  ) {
    return `Untuk pembayaran dan nota:
• **Struk Digital & Unduh PDF**: Kakak bisa langsung menekan tombol **"Unduh PDF"** atau **"Cetak Struk"** di layar Status Seduh / Riwayat Pesanan.
• **Metode Pembayaran**: Kami menerima QRIS online (GoPay, OVO, Dana, BCA, ShopeePay) serta pembayaran langsung di kasir depan.
Jika butuh struk fisik kasir yang diantarkan ke meja, beri tahu kami ya kak!`;
  }

  // 15. Status Pesanan Saya / Lama / Berapa Menit
  if (
    q.includes('pesanan saya') ||
    q.includes('lama') ||
    q.includes('kapan') ||
    q.includes('status') ||
    q.includes('antrean')
  ) {
    if (orderNumber) {
      return `Pesanan kakak dengan nomor tiket **${orderNumber}** saat ini tercatat di bar seduh. Barista kami sedang menimbang dan mengekstraksi racikan pesanan dengan teliti (estimasi seduh rata-rata 3-5 menit). Begitu siap, tim runner akan langsung mengantarkannya ke ${tableName}!`;
    }
    return `Kakak saat ini berada di **${tableName}**. Saat ini belum ada pesanan aktif yang terdaftar atas meja ini. Kakak bisa membuka Katalog Menu untuk memilih hidangan dan kami seduhkan segar ya!`;
  }

  // 16. Sapaan / Terima Kasih
  if (
    q.includes('halo') ||
    q.includes('hai') ||
    q.includes('pagi') ||
    q.includes('siang') ||
    q.includes('sore') ||
    q.includes('malam') ||
    q.includes('assalamualaikum') ||
    q.includes('permisi')
  ) {
    return `Halo kak! Senang sekali menyapa kakak di **${tableName}**. Saya Barista Kopi Nyapa, siap membantu menjawab pertanyaan kakak seputar kopi, menu, racikan khusus, atau kebutuhan di meja. Ada yang ingin kakak tanyakan?`;
  }

  if (
    q.includes('makasih') ||
    q.includes('terima kasih') ||
    q.includes('thanks') ||
    q.includes('mantap') ||
    q.includes('oke') ||
    q.includes('sip')
  ) {
    return `Sama-sama dengan senang hati kak! Selamat menikmati setiap tegukan kopi dan suasana tenang di Kopi Nyapa. Jika butuh bantuan atau ingin seduhan lain, jangan sungkan panggil saya lagi ya!`;
  }

  // 17. Default / Fallback Cerdas
  return `Terima kasih atas pertanyaannya kak! Pertanyaan kakak seputar "${rawQuery}" telah saya catat. Barista kami di bar siap melayani kebutuhan kakak di **${tableName}**. 
Jika kakak butuh rekomendasi menu, air putih, Wi-Fi, atau bantuan langsung di meja, silakan klik salah satu tombol cepat di atas atau tanyakan lagi ya kak!`;
}
