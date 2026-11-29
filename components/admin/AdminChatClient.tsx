'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  ChatThread,
  ChatThreadMessage,
  getAllChatThreads,
  sendBaristaManualMessage,
  toggleThreadAutoReply,
  isGlobalAutoReplyEnabled,
  setGlobalAutoReplyEnabled,
  markThreadAsReadByAdmin,
  subscribeToChatEvents,
  generateBaristaAnswer,
} from '@/lib/barista-chat';
import {
  MessageSquare,
  Bot,
  User,
  Coffee,
  Send,
  Sparkles,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Volume2,
  ShieldAlert,
  ArrowRight,
  RotateCcw,
  Plus,
} from 'lucide-react';

const BARISTA_TEMPLATES = [
  'Siap kak, pesanan sedang diseduh teliti oleh tim barista kami.',
  'Segelas air putih segar dan es batu segera kami antarkan ke meja.',
  'Tim floor runner kami segera menuju meja Anda untuk merapikannya.',
  'Tisu dan sedotan tambahan segera kami bawakan ke meja ya kak.',
  'Struk resmi pesanan bisa diunduh PDF atau dicetak langsung di menu Status Pesanan ya kak.',
  'Baik kak, custom request (gula / es / susu) sudah kami sesuaikan di racikan.',
];

function playAdminNotificationChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [659.25, 880.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      gain.gain.setValueAtTime(0.18, now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.35);
    });
  } catch {}
}

export function AdminChatClient() {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [selectedTableId, setSelectedTableId] = useState<string>('');
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [globalAuto, setGlobalAuto] = useState(true);
  const [staffName, setStaffName] = useState('Barista Arya');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Load threads on mount & subscribe to live updates
  useEffect(() => {
    const initial = getAllChatThreads();
    setThreads(initial);
    if (initial.length > 0) {
      setSelectedTableId(initial[0].tableId);
      markThreadAsReadByAdmin(initial[0].tableId);
    }
    setGlobalAuto(isGlobalAutoReplyEnabled());

    const unsubscribe = subscribeToChatEvents((event) => {
      const updatedList = getAllChatThreads();
      setThreads(updatedList);

      if (event.type === 'CUSTOMER_MESSAGE') {
        playAdminNotificationChime();
        triggerToast(`Pesan baru dari ${event.thread.tableName}!`);
      }

      if (event.tableId === selectedTableId) {
        markThreadAsReadByAdmin(selectedTableId);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (selectedTableId) {
      markThreadAsReadByAdmin(selectedTableId);
      setTimeout(scrollToBottom, 50);
    }
  }, [selectedTableId]);

  const activeThread = threads.find((t) => t.tableId === selectedTableId) || threads[0];

  const handleSelectThread = (tableId: string) => {
    setSelectedTableId(tableId);
    markThreadAsReadByAdmin(tableId);
  };

  // Toggle Global Auto-Reply
  const handleToggleGlobalAuto = () => {
    const nextVal = !globalAuto;
    setGlobalAuto(nextVal);
    setGlobalAutoReplyEnabled(nextVal);
    triggerToast(`Mode Otomatis Global ${nextVal ? 'Diaktifkan' : 'Dinonaktifkan'}!`);
  };

  // Toggle Thread Auto-Reply
  const handleToggleThreadAuto = (tableId: string) => {
    if (!activeThread) return;
    const nextVal = !activeThread.isAutoReplyEnabled;
    const updated = toggleThreadAutoReply(tableId, nextVal);
    if (updated) {
      setThreads(getAllChatThreads());
      triggerToast(
        `${activeThread.tableName} dialihkan ke Mode ${nextVal ? 'Otomatis (Bot)' : 'Manual (Barista Langsung)'}!`
      );
    }
  };

  // Send Barista Manual Reply
  const handleSendManualReply = (textToSend?: string) => {
    const msg = (textToSend || inputText).trim();
    if (!msg || !activeThread) return;

    const res = sendBaristaManualMessage(activeThread.tableId, msg, staffName);
    if (res) {
      setThreads(getAllChatThreads());
      setInputText('');
      setTimeout(scrollToBottom, 50);
      triggerToast(`Balasan manual terkirim ke ${activeThread.tableName}!`);
    }
  };

  // AI Suggestion Assistant for Barista: Drafts suggested answer into input box
  const handleGenerateSuggestion = () => {
    if (!activeThread || activeThread.messages.length === 0) return;
    const lastCustomerMsg = [...activeThread.messages].reverse().find((m) => m.sender === 'customer');
    if (!lastCustomerMsg) {
      setInputText('Halo kak! Ada yang bisa kami bantu seduhkan untuk Anda di meja?');
      return;
    }
    const suggestion = generateBaristaAnswer(lastCustomerMsg.text, activeThread.tableName, activeThread.orderNumber);
    setInputText(suggestion);
    triggerToast('Draf saran jawaban bot berhasil disalin ke kolom input!');
  };

  const filteredThreads = threads.filter((t) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.tableName.toLowerCase().includes(q) ||
      (t.customerName && t.customerName.toLowerCase().includes(q)) ||
      (t.orderNumber && t.orderNumber.toLowerCase().includes(q))
    );
  });

  const totalUnreadCount = threads.reduce((sum, t) => sum + (t.unreadAdminCount || 0), 0);

  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-12 animate-in fade-in">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-20 right-8 z-50 px-4 py-2.5 rounded-2xl bg-[#23170F] text-[#F7F1E8] border border-[#C79A4B]/50 shadow-2xl text-xs font-semibold flex items-center gap-2 animate-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-[#C79A4B]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Header Card */}
      <div className="p-6 rounded-3xl bg-[#FFFDF9] border border-[#DECDB8] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-[#EDE4D5] text-[#8C6222]">
              <MessageSquare className="w-5 h-5 text-[#C79A4B]" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8C7662]">
              Live Barista Dispatcher &amp; Help Desk
            </span>
            {totalUnreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-bold animate-pulse">
                {totalUnreadCount} Pesan Baru
              </span>
            )}
          </div>
          <h2 className="font-serif font-bold text-2xl text-[#302116]">
            Chat Barista Interaktif
          </h2>
          <p className="text-xs text-[#7A6A5B] mt-0.5">
            Komunikasi dua arah antara barista di bar dan pelanggan di setiap meja (Mode Otomatis AI &amp; Manual).
          </p>
        </div>

        {/* Global Auto-Reply Controller */}
        <div className="flex items-center gap-3 bg-[#EDE4D5]/80 p-2 rounded-2xl border border-[#DFCBB5] self-start md:self-auto">
          <div className="text-right pl-2 hidden sm:block">
            <p className="text-xs font-bold text-[#302116]">
              Mode Otomatis Global
            </p>
            <p className="text-[10px] text-[#7A6A5B]">
              {globalAuto ? 'AI membalas cepat semua meja' : 'Semua meja menunggu balasan manual'}
            </p>
          </div>
          <button
            onClick={handleToggleGlobalAuto}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer ${
              globalAuto
                ? 'bg-emerald-800 text-white hover:bg-emerald-900'
                : 'bg-[#3D2B1F] text-[#F7F1E8] hover:bg-[#4E3728]'
            }`}
          >
            {globalAuto ? (
              <>
                <Bot className="w-4 h-4 text-emerald-300" />
                <span>Otomatis (Aktif)</span>
              </>
            ) : (
              <>
                <User className="w-4 h-4 text-[#C79A4B]" />
                <span>Manual Saja</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* =========================================================
            LEFT COLUMN: DAFTAR PERCAKAPAN MEJA (4 COLS)
            ========================================================= */}
        <div className="lg:col-span-4 bg-[#FFFDF9] rounded-3xl border border-[#DECDB8] shadow-sm overflow-hidden flex flex-col h-[650px]">
          {/* Search Table */}
          <div className="p-3.5 border-b border-[#DFCBB5] bg-[#FAF6F0]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8C7662] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor meja atau nama tamu..."
                className="w-full pl-9 pr-3 py-2 bg-[#EDE4D5]/70 rounded-xl text-xs text-[#302116] placeholder:text-[#8C7662] outline-none focus:ring-1 focus:ring-[#C79A4B]"
              />
            </div>
          </div>

          {/* Threads List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#DFCBB5]/50 p-2 space-y-1">
            {filteredThreads.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#7A6A5B] space-y-1">
                <Coffee className="w-8 h-8 mx-auto text-[#C79A4B] opacity-50 mb-1" />
                <p className="font-semibold text-[#302116]">Tidak Ada Percakapan</p>
                <p className="text-[11px]">Belum ada pesan masuk dari filter ini.</p>
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const isSelected = thread.tableId === selectedTableId;
                const lastMsg = thread.messages[thread.messages.length - 1];

                return (
                  <div
                    key={thread.tableId}
                    onClick={() => handleSelectThread(thread.tableId)}
                    className={`p-3.5 rounded-2xl cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-md'
                        : 'hover:bg-[#FAF6F0] text-[#302116]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-bold text-xs truncate">
                          {thread.tableName}
                        </span>
                        {thread.unreadAdminCount > 0 && (
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                        )}
                      </div>
                      <span
                        className={`text-[10px] shrink-0 ${
                          isSelected ? 'text-[#DECDB8]' : 'text-[#8C7662]'
                        }`}
                      >
                        {lastMsg ? lastMsg.time : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] mb-1.5">
                      <User
                        className={`w-3 h-3 ${
                          isSelected ? 'text-[#C79A4B]' : 'text-[#8C6222]'
                        }`}
                      />
                      <span className="truncate">
                        {thread.customerName || 'Tamu Kedai'}
                      </span>
                      {thread.orderNumber && (
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-semibold ${
                            isSelected
                              ? 'bg-white/15 text-[#C79A4B]'
                              : 'bg-[#EDE4D5] text-[#5A4535]'
                          }`}
                        >
                          {thread.orderNumber}
                        </span>
                      )}
                    </div>

                    {/* Snippet message */}
                    <p
                      className={`text-[11px] line-clamp-1 leading-tight ${
                        isSelected ? 'text-[#DECDB8]' : 'text-[#7A6A5B]'
                      }`}
                    >
                      {lastMsg ? (
                        <span>
                          <strong className={isSelected ? 'text-white' : 'text-[#302116]'}>
                            {lastMsg.sender === 'customer' ? 'Tamu: ' : 'Barista: '}
                          </strong>
                          {lastMsg.text}
                        </span>
                      ) : (
                        'Belum ada pesan'
                      )}
                    </p>

                    {/* Mode Tag & Unread Badge */}
                    <div className="flex items-center justify-between pt-2 mt-1 border-t border-white/10 text-[10px]">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold text-[9px] ${
                          thread.isAutoReplyEnabled
                            ? isSelected
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                              : 'bg-emerald-100 text-emerald-800'
                            : isSelected
                            ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {thread.isAutoReplyEnabled ? 'Otomatis (Bot)' : 'Manual'}
                      </span>

                      {thread.unreadAdminCount > 0 && (
                        <span className="px-2 py-0.2 rounded-full bg-rose-600 text-white font-bold text-[9px]">
                          {thread.unreadAdminCount} baru
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* =========================================================
            RIGHT COLUMN: AREA PERCAKAPAN & KONTROL MANUAL (8 COLS)
            ========================================================= */}
        <div className="lg:col-span-8 bg-[#FFFDF9] rounded-3xl border border-[#DECDB8] shadow-sm overflow-hidden flex flex-col h-[650px]">
          {activeThread ? (
            <>
              {/* Header Percakapan Meja Terpilih */}
              <div className="p-4 bg-[#EDE4D5]/90 border-b border-[#DFCBB5] flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-base text-[#302116]">
                      {activeThread.tableName}
                    </h3>
                    <span className="px-2 py-0.5 rounded-md bg-[#DFD0BD] text-[#302116] text-[10px] font-bold">
                      {activeThread.floor || 'Area Meja'}
                    </span>
                    {activeThread.orderNumber && (
                      <span className="px-2 py-0.5 rounded-md bg-[#2C1E14] text-[#C79A4B] text-[10px] font-bold font-mono">
                        {activeThread.orderNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#7A6A5B] flex items-center gap-1 mt-0.5">
                    <User className="w-3 h-3 text-[#C79A4B]" />
                    <span>Tamu Pemesan: <strong className="text-[#302116]">{activeThread.customerName || 'Tamu Kedai'}</strong></span>
                  </p>
                </div>

                {/* Per-Thread Auto-Reply Toggle */}
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-[10px] font-semibold text-[#7A6A5B]">Mode Balasan Meja Ini:</p>
                    <p className="text-xs font-bold text-[#302116]">
                      {activeThread.isAutoReplyEnabled ? 'Otomatis (AI Bot)' : 'Manual (Barista)'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleThreadAuto(activeThread.tableId)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer ${
                      activeThread.isAutoReplyEnabled
                        ? 'bg-emerald-800 text-white hover:bg-emerald-900'
                        : 'bg-amber-600 text-white hover:bg-amber-700'
                    }`}
                  >
                    {activeThread.isAutoReplyEnabled ? (
                      <>
                        <Bot className="w-3.5 h-3.5 text-emerald-300" />
                        <span>Alihkan ke Manual</span>
                      </>
                    ) : (
                      <>
                        <User className="w-3.5 h-3.5" />
                        <span>Alihkan ke Otomatis</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Status Banner */}
              <div className="px-4 py-1.5 bg-[#FAF6F0] border-b border-[#DFCBB5] text-[11px] text-[#7A6A5B] flex items-center justify-between">
                <span>
                  {activeThread.isAutoReplyEnabled
                    ? 'Mode Otomatis Aktif: Setiap pesan tamu akan dijawab instan oleh bot pengetahuan Kopi Nyapa, namun Barista tetap bisa mengetik manual kapan saja.'
                    : 'Mode Manual Aktif: Bot dimatikan untuk meja ini. Barista menjawab langsung secara personal.'}
                </span>
                <span className="font-semibold text-[#8C6222] shrink-0 ml-2">
                  Staff: {staffName}
                </span>
              </div>

              {/* Messages Stream */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FFFDF9]">
                {activeThread.messages.map((msg) => {
                  const isCustomer = msg.sender === 'customer';

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isCustomer ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl p-3.5 text-xs shadow-xs leading-relaxed ${
                          isCustomer
                            ? 'bg-[#EDE4D5] text-[#302116] rounded-bl-xs border border-[#DFCBB5]'
                            : 'bg-[#2C1E14] text-[#F7F1E8] rounded-br-xs'
                        }`}
                      >
                        {/* Header Message */}
                        <div className="flex items-center justify-between gap-3 text-[10px] font-bold mb-1">
                          <span
                            className={
                              isCustomer ? 'text-[#8C6222]' : 'text-[#C79A4B]'
                            }
                          >
                            {isCustomer
                              ? `Tamu (${activeThread.customerName || 'Pelanggan'})`
                              : msg.senderName || 'Barista'}
                          </span>
                          {msg.isAutoReply && (
                            <span className="px-1.5 py-0.2 rounded bg-emerald-900/60 text-emerald-300 text-[8px] uppercase tracking-wider">
                              Auto-Bot
                            </span>
                          )}
                          {!msg.isAutoReply && !isCustomer && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-500/30 text-amber-300 text-[8px] uppercase tracking-wider">
                              Manual
                            </span>
                          )}
                        </div>

                        {/* Content */}
                        <div className="whitespace-pre-line text-xs">{msg.text}</div>

                        {/* Timestamp */}
                        <div
                          className={`text-[9px] mt-1.5 text-right ${
                            isCustomer ? 'text-[#7A6A5B]' : 'text-[#DECDB8]'
                          }`}
                        >
                          {msg.time}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Template Buttons */}
              <div className="p-2.5 bg-[#FAF6F0] border-t border-[#DFCBB5]">
                <div className="flex items-center justify-between mb-1.5 text-[10px] text-[#7A6A5B]">
                  <span className="font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#C79A4B]" />
                    Template Balasan Cepat Barista (Klik untuk Kirim Langsung):
                  </span>
                  <button
                    onClick={handleGenerateSuggestion}
                    className="text-[10px] font-bold text-[#8C6222] hover:text-[#3D2B1F] flex items-center gap-1 underline cursor-pointer"
                  >
                    <span>Draf Jawaban Cerdas</span>
                  </button>
                </div>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {BARISTA_TEMPLATES.map((tmpl, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendManualReply(tmpl)}
                      className="whitespace-nowrap px-3 py-1 rounded-full text-[10.5px] font-semibold bg-[#EDE4D5]/80 hover:bg-[#3D2B1F] hover:text-[#F7F1E8] text-[#5A4535] border border-[#DFCBB5] transition-all shadow-2xs active:scale-95 cursor-pointer"
                    >
                      {tmpl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Reply Box */}
              <div className="p-3 bg-[#FFFDF9] border-t border-[#DFCBB5] flex items-center gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSendManualReply();
                    }
                  }}
                  placeholder={`Ketik pesan balasan manual dari ${staffName} ke ${activeThread.tableName}...`}
                  className="flex-1 px-4 py-2.5 bg-[#EDE4D5]/60 hover:bg-[#EDE4D5] rounded-2xl text-xs text-[#2C1E14] placeholder:text-[#8C7662] outline-none focus:ring-1 focus:ring-[#C79A4B] transition-colors"
                />
                <button
                  onClick={() => handleSendManualReply()}
                  disabled={!inputText.trim()}
                  className={`px-5 py-2.5 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-sm ${
                    inputText.trim()
                      ? 'bg-[#2C1E14] hover:bg-[#3D2B1F] text-[#F7F1E8] active:scale-95 cursor-pointer'
                      : 'bg-[#EDE4D5] text-[#8C7662] cursor-not-allowed opacity-60'
                  }`}
                >
                  <span>Kirim Manual</span>
                  <Send className="w-3.5 h-3.5 text-[#C79A4B]" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#7A6A5B]">
              <Coffee className="w-12 h-12 text-[#C79A4B] opacity-50 mb-2" />
              <p className="font-serif font-bold text-lg text-[#302116]">Pilih Percakapan Meja</p>
              <p className="text-xs max-w-sm mt-1">
                Silakan pilih salah satu meja di panel sebelah kiri untuk melihat pesan masuk dan mengirim balasan manual.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
