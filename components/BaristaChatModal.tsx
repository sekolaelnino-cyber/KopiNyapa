'use client';

import React, { useState, useEffect, useRef } from 'react';
import { TableInfo } from '@/lib/types';
import {
  getOrCreateThread,
  sendCustomerMessage,
  subscribeToChatEvents,
  markThreadAsReadByCustomer,
  ChatThread,
  ChatThreadMessage,
} from '@/lib/barista-chat';
import {
  Coffee,
  X,
  Send,
  Sparkles,
  Wifi,
  MapPin,
  Clock,
  RotateCcw,
  Receipt,
  User,
  Trash2,
  HelpCircle,
  CheckCircle2,
  Bot,
} from 'lucide-react';

interface BaristaChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTable: TableInfo;
  orderNumber?: string;
}

interface QuickChip {
  label: string;
  query: string;
  category: string;
}

const QUICK_CHIPS: QuickChip[] = [
  { label: 'Rekomendasi Kopi', query: 'Rekomendasi kopi terfavorit apa ya kak?', category: 'menu' },
  { label: 'Password Wi-Fi & Colokan', query: 'Password wifi dan colokan listrik di mana?', category: 'facility' },
  { label: 'Kopi yang Nggak Pahit / Manis', query: 'Kopi yang rasanya manis, creamy dan tidak pahit apa?', category: 'menu' },
  { label: 'Kopi Aman untuk Lambung', query: 'Ada kopi yang aman untuk asam lambung / maag?', category: 'menu' },
  { label: 'Minta Air Putih & Es', query: 'Bisa minta air putih dan es batu tambahan ke meja?', category: 'table' },
  { label: 'Menu Pastry & Cemilan', query: 'Ada pastry atau cemilan apa saja yang enak?', category: 'menu' },
  { label: 'Asal Biji Kopi (Beans)', query: 'Biji kopi yang dipakai dari single origin mana saja?', category: 'knowledge' },
  { label: 'Status Pesanan Saya', query: 'Berapa lama estimasi pesanan saya siap?', category: 'order' },
  { label: 'Lokasi Toilet & Musholla', query: 'Di mana letak toilet dan musholla?', category: 'facility' },
  { label: 'Info Struk & Pembayaran', query: 'Bisa bayar pakai apa saja dan struknya bagaimana?', category: 'payment' },
  { label: 'Minta Bersihkan Meja', query: 'Bisa minta tolong bersihkan meja saya sebentar?', category: 'table' },
  { label: 'Jam Buka & Operasional', query: 'Kopi Nyapa buka dari jam berapa sampai jam berapa?', category: 'general' },
];

function playChatChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.setValueAtTime(880.0, now + 0.08); // A5
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  } catch {}
}

export const BaristaChatModal: React.FC<BaristaChatModalProps> = ({
  isOpen,
  onClose,
  currentTable,
  orderNumber,
}) => {
  const [thread, setThread] = useState<ChatThread>(() =>
    getOrCreateThread(currentTable.id, currentTable.name, { orderNumber, floor: currentTable.floor })
  );
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      const current = getOrCreateThread(currentTable.id, currentTable.name, {
        orderNumber,
        floor: currentTable.floor,
      });
      setThread(current);
      markThreadAsReadByCustomer(currentTable.id);
      setTimeout(scrollToBottom, 100);
    }

    const unsubscribe = subscribeToChatEvents((event) => {
      if (event.tableId === currentTable.id) {
        setThread({ ...event.thread });
        markThreadAsReadByCustomer(currentTable.id);
        if (event.type === 'BARISTA_MANUAL_MESSAGE' || event.type === 'BARISTA_AUTO_MESSAGE') {
          playChatChime();
          setIsTyping(false);
        }
      }
    });

    return () => unsubscribe();
  }, [isOpen, currentTable.id, currentTable.name, orderNumber, currentTable.floor]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 50);
    }
  }, [thread.messages, isTyping, isOpen]);

  if (!isOpen) return null;

  const sendMessage = (textToSend: string) => {
    if (!textToSend.trim() || isTyping) return;

    setInputText('');

    const { thread: updatedThread, autoReplyPromise } = sendCustomerMessage(
      currentTable.id,
      currentTable.name,
      textToSend,
      { orderNumber, floor: currentTable.floor }
    );

    setThread({ ...updatedThread });

    if (autoReplyPromise) {
      setIsTyping(true);
      autoReplyPromise.then((reply) => {
        setIsTyping(false);
        if (reply) {
          playChatChime();
        }
      });
    }
  };

  const handleResetChat = () => {
    const updated: ChatThread = {
      ...thread,
      messages: [
        {
          id: `m-init-${Date.now()}`,
          sender: 'barista',
          senderName: 'Barista Arya',
          isAutoReply: true,
          text: `Percakapan telah diatur ulang. Ada hal lain yang ingin kakak tanyakan ke Barista seputar hidangan Kopi Nyapa di ${currentTable.name}?`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          timestamp: Date.now(),
        },
      ],
      lastUpdated: Date.now(),
    };
    setThread(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#2C1E14]/65 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Box */}
      <div className="relative z-10 w-full max-w-lg bg-[#FAF6F0] rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[590px] max-h-[92vh] border border-[#DECDB8] animate-in zoom-in-95">
        {/* Header Barista */}
        <div className="bg-[#2C1E14] text-[#F7F1E8] px-5 py-3.5 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-[#3D2B1F] border border-[#C79A4B]/60 flex items-center justify-center text-[#C79A4B] shadow-inner">
                <Coffee className="w-5 h-5 text-[#C79A4B]" />
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#2C1E14]"></span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-serif font-bold text-sm tracking-wide text-[#F7F1E8]">
                  Barista Kopi Nyapa
                </h3>
                <span className="px-1.5 py-0.2 rounded-md bg-[#C79A4B]/20 text-[#C79A4B] text-[9px] font-bold">
                  Online
                </span>
              </div>
              <p className="text-[11px] text-[#DECDB8] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-[#C79A4B] shrink-0" />
                <span>{currentTable.name} · {currentTable.floor}</span>
                {orderNumber && <span className="text-[#C79A4B]">· Tiket {orderNumber}</span>}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleResetChat}
              className="p-1.5 rounded-full hover:bg-white/10 text-[#DECDB8] hover:text-[#F7F1E8] transition-colors"
              title="Mulai Percakapan Baru"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/10 text-[#DECDB8] hover:text-[#F7F1E8] transition-colors"
              title="Tutup Chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Mode Indicator Banner */}
        <div className="px-4 py-1.5 bg-[#EDE4D5] border-b border-[#DFCBB5] text-[10px] text-[#7A6A5B] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {thread.isAutoReplyEnabled ? (
              <>
                <Bot className="w-3.5 h-3.5 text-emerald-700" />
                <span className="font-medium text-[#443023]">
                  Mode Otomatis Aktif · Pertanyaan dijawab seketika oleh asisten barista.
                </span>
              </>
            ) : (
              <>
                <User className="w-3.5 h-3.5 text-[#8C6222]" />
                <span className="font-medium text-[#443023]">
                  Mode Manual Aktif · Terhubung langsung ke Barista di meja kasir/bar.
                </span>
              </>
            )}
          </div>
          <span
            className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
              thread.isAutoReplyEnabled
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            {thread.isAutoReplyEnabled ? 'Auto-Bot' : 'Barista Langsung'}
          </span>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF6F0]">
          {thread.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-xs ${
                  msg.sender === 'customer'
                    ? 'bg-[#2C1E14] text-[#F7F1E8] rounded-br-xs'
                    : 'bg-[#FFFDF9] text-[#2C1E14] border border-[#DFCBB5] rounded-bl-xs'
                }`}
              >
                {msg.sender === 'barista' && (
                  <div className="flex items-center gap-1 text-[10px] font-bold text-[#8C6222] mb-1">
                    <Coffee className="w-3 h-3 text-[#C79A4B]" />
                    <span>{msg.senderName || 'Barista Arya'}</span>
                    {!msg.isAutoReply && (
                      <span className="ml-1 px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 text-[8px] font-bold">
                        Pesan Manual
                      </span>
                    )}
                  </div>
                )}
                <div className="whitespace-pre-line">{msg.text}</div>
                <p
                  className={`text-[9px] mt-1.5 text-right ${
                    msg.sender === 'customer' ? 'text-[#DECDB8]' : 'text-[#8C6222]'
                  }`}
                >
                  {msg.time}
                </p>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start items-center gap-2">
              <div className="p-3 rounded-2xl bg-[#FFFDF9] border border-[#DFCBB5] rounded-bl-xs shadow-xs flex items-center gap-2 text-xs text-[#7A6A5B]">
                <Coffee className="w-3.5 h-3.5 text-[#C79A4B] animate-spin" />
                <span>Barista Arya sedang meracik jawaban...</span>
                <span className="flex gap-1 ml-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B] animate-bounce"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B] animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C79A4B] animate-bounce [animation-delay:0.4s]"></span>
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3 py-2 bg-[#EDE4D5]/80 border-t border-[#DFCBB5]">
          <div className="flex items-center justify-between mb-1 text-[10px] text-[#7A6A5B]">
            <span className="font-semibold flex items-center gap-1">
              <HelpCircle className="w-3 h-3 text-[#C79A4B]" />
              Pertanyaan Cepat (Klik untuk Bertanya):
            </span>
          </div>
          <div className="overflow-x-auto no-scrollbar flex gap-1.5 pb-1">
            {QUICK_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(chip.query)}
                disabled={isTyping}
                className="whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-semibold bg-[#FFFDF9] hover:bg-[#2C1E14] hover:text-[#F7F1E8] text-[#5A4535] border border-[#DFCBB5] transition-all shadow-2xs active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-[#FFFDF9] border-t border-[#DECDB8] flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                sendMessage(inputText);
              }
            }}
            disabled={isTyping}
            placeholder={
              thread.isAutoReplyEnabled
                ? 'Tanyakan apa saja ke barista (rekomendasi, wifi, dll)...'
                : 'Ketik pesan langsung ke Barista di meja bar...'
            }
            className="flex-1 px-4 py-2.5 bg-[#EDE4D5]/60 hover:bg-[#EDE4D5] rounded-2xl text-xs text-[#2C1E14] placeholder:text-[#8C7662] outline-none focus:ring-1 focus:ring-[#C79A4B] transition-colors"
          />
          <button
            onClick={() => sendMessage(inputText)}
            disabled={!inputText.trim() || isTyping}
            className={`px-4 py-2.5 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-sm ${
              inputText.trim() && !isTyping
                ? 'bg-[#2C1E14] hover:bg-[#3D2B1F] text-[#F7F1E8] active:scale-95 cursor-pointer'
                : 'bg-[#EDE4D5] text-[#8C7662] cursor-not-allowed opacity-60'
            }`}
          >
            <span>Kirim</span>
            <Send className="w-3.5 h-3.5 text-[#C79A4B]" />
          </button>
        </div>
      </div>
    </div>
  );
};
