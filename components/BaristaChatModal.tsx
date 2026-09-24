'use client';

import React, { useState } from 'react';
import { ChatMessage, TableInfo } from '@/lib/types';

interface BaristaChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTable: TableInfo;
  orderNumber?: string;
}

const QUICK_PROMPTS = [
  'Minta air putih hangat ya kak',
  'Bisa tolong sediakan tisu & sedotan?',
  'Tolong kopinya dibuat agak panas ya',
  'Minta bill cetak / struk fisik',
  'Di mana letak toilet & musholla?',
];

export const BaristaChatModal: React.FC<BaristaChatModalProps> = ({
  isOpen,
  onClose,
  currentTable,
  orderNumber,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'barista',
      text: `Halo kak! Pesanan untuk ${currentTable.name} sedang kami racik. Ada yang bisa kami bantu?`,
      time: 'Baru saja',
    },
  ]);
  const [inputText, setInputText] = useState('');

  if (!isOpen) return null;

  const sendMessage = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'customer',
      text: textToSend.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    // Simulate Barista thoughtful quiet response
    setTimeout(() => {
      let reply = 'Siap kak, segera kami siapkan dan antarkan langsung ke meja Anda tanpa mengganggu kenyamanan. Terima kasih.';
      if (textToSend.toLowerCase().includes('air')) {
        reply = 'Baik kak, segelas air putih hangat segera kami antarkan ke meja. Nikmati momen Anda.';
      } else if (textToSend.toLowerCase().includes('tisu') || textToSend.toLowerCase().includes('sedotan')) {
        reply = 'Siap kak, tisu dan sedotan tambahan segera meluncur ke meja.';
      } else if (textToSend.toLowerCase().includes('toilet') || textToSend.toLowerCase().includes('musholla')) {
        reply = 'Toilet dan Musholla berada di Lantai 1 sebelah kanan lorong dekat taman indoor ya kak.';
      }

      const baristaMsg: ChatMessage = {
        id: `barista-${Date.now()}`,
        sender: 'barista',
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, baristaMsg]);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#3d2b1f]/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Box */}
      <div className="relative z-10 w-full max-w-md bg-[#ffffff] rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[520px] max-h-[90vh] border border-[#e0d3c0]/40 animate-scale-in">
        {/* Header */}
        <div className="bg-[#3d2b1f] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#c79a4b] text-[#3d2b1f] flex items-center justify-center font-bold">
              <span className="material-symbols-outlined text-[20px]">local_cafe</span>
            </div>
            <div>
              <h3 className="font-headline font-bold text-sm">Barista Kopi Nyapa</h3>
              <p className="text-[10px] text-[#c79a4b]/80">
                {currentTable.name} • {orderNumber || 'Active Order'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Message stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f7f1e8]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                  msg.sender === 'customer'
                    ? 'bg-[#3d2b1f] text-white rounded-br-none'
                    : 'bg-[#ffffff] text-[#3d2b1f] border border-[#e0d3c0] rounded-bl-none'
                }`}
              >
                <p>{msg.text}</p>
                <p
                  className={`text-[9px] mt-1 text-right ${
                    msg.sender === 'customer' ? 'text-white/60' : 'text-[#7a6a5b]'
                  }`}
                >
                  {msg.time}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Prompts */}
        <div className="px-3 py-2 bg-[#f0e4d3] border-t border-[#e0d3c0] overflow-x-auto no-scrollbar flex gap-2">
          {QUICK_PROMPTS.map((prompt, i) => (
            <button
              key={i}
              onClick={() => sendMessage(prompt)}
              className="whitespace-nowrap px-3 py-1 bg-white hover:bg-[#c79a4b]/40 text-[#7a6a5b] hover:text-[#3d2b1f] rounded-full text-[10px] font-semibold border border-[#e0d3c0]/60 transition-colors shadow-2xs"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input bar */}
        <div className="p-3 bg-white border-t border-[#e0d3c0] flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                sendMessage(inputText);
              }
            }}
            placeholder="Tulis pesan tenang ke barista..."
            className="flex-1 px-4 py-2.5 bg-[#f0e4d3] rounded-full text-xs text-[#3d2b1f] placeholder:text-[#7a6a5b] outline-none focus:ring-1 focus:ring-[#c79a4b]"
          />
          <button
            onClick={() => sendMessage(inputText)}
            disabled={!inputText.trim()}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
              inputText.trim()
                ? 'bg-[#3d2b1f] text-white hover:bg-[#4a3324]'
                : 'bg-[#f0e4d3] text-[#7a6a5b] cursor-not-allowed'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">send</span>
          </button>
        </div>
      </div>
    </div>
  );
};