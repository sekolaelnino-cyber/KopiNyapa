import Link from 'next/link';
import { Settings, ChevronLeft, Store, Shield, Bell, Coffee } from 'lucide-react';

export default function AdminPengaturanPage() {
  return (
    <div className="max-w-[1340px] mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/admin"
              className="text-xs font-semibold text-[#C79A4B] hover:underline flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Kembali ke Dashboard
            </Link>
          </div>
          <h1 className="font-serif text-3xl font-semibold text-[#302116]">
            Pengaturan Kedai &amp; Operasional
          </h1>
          <p className="text-xs text-[#7A6A5B] mt-1">
            Konfigurasi kedai Kopi Nyapa, staf barista, dan preferensi operasional.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-[#EFE5D6] rounded-3xl p-6 border border-[#DECDB8] shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#3D2B1F] text-[#C79A4B] flex items-center justify-center">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-[#302116]">Profil Kedai</h3>
              <p className="text-xs text-[#7A6A5B]">Informasi gerai Kopi Nyapa</p>
            </div>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-[#DFCBB5]">
              <span className="text-[#7A6A5B]">Nama Kedai:</span>
              <span className="font-semibold text-[#302116]">Kopi Nyapa</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#DFCBB5]">
              <span className="text-[#7A6A5B]">Area Aktif:</span>
              <span className="font-semibold text-[#302116]">Zen Garden &amp; Indoor Slow Bar</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#7A6A5B]">Jam Operasional:</span>
              <span className="font-semibold text-[#302116]">07:00 - 22:00 WIB</span>
            </div>
          </div>
        </div>

        <div className="bg-[#EFE5D6] rounded-3xl p-6 border border-[#DECDB8] shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#3D2B1F] text-[#C79A4B] flex items-center justify-center">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-[#302116]">Standar Seduhan</h3>
              <p className="text-xs text-[#7A6A5B]">Parameter ketenangan &amp; waktu penyajian</p>
            </div>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-[#DFCBB5]">
              <span className="text-[#7A6A5B]">Target Waktu Seduh:</span>
              <span className="font-semibold text-[#302116]">&lt; 08:00 Menit</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#DFCBB5]">
              <span className="text-[#7A6A5B]">Batas Layanan Meja:</span>
              <span className="font-semibold text-[#302116]">45 Menit (Reminder Air Infus)</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#7A6A5B]">House Blend Arabica:</span>
              <span className="font-semibold text-[#302116]">Medium-Dark Slow Roast</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
