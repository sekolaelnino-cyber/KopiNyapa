import { Coffee } from 'lucide-react';

export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Top Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#DECDB8]">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-[#DECDB8]/60 rounded-full"></div>
          <div className="h-8 w-64 bg-[#DFCBB5] rounded-xl"></div>
          <div className="h-3 w-48 bg-[#DECDB8]/50 rounded-full"></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-10 w-28 bg-[#DFCBB5] rounded-2xl"></div>
          <div className="h-10 w-32 bg-[#DFCBB5] rounded-2xl"></div>
        </div>
      </div>

      {/* Subtle Loading Pill */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EADCC8] border border-[#DFCBB5] text-xs text-[#302116]">
        <Coffee className="w-4 h-4 text-[#C79A4B] animate-spin" />
        <span className="font-medium">Menyiapkan data Kopi Nyapa...</span>
      </div>

      {/* 4 Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-5 rounded-3xl bg-[#EFE5D6]/70 border border-[#DECDB8] space-y-3"
          >
            <div className="flex justify-between items-center">
              <div className="h-3 w-24 bg-[#DECDB8] rounded-full"></div>
              <div className="w-8 h-8 rounded-xl bg-[#DFCBB5]"></div>
            </div>
            <div className="h-7 w-32 bg-[#DFCBB5] rounded-xl"></div>
            <div className="h-2.5 w-40 bg-[#DECDB8]/60 rounded-full"></div>
          </div>
        ))}
      </div>

      {/* Main Content Area Skeleton (Chart / Table) */}
      <div className="p-6 rounded-3xl bg-[#EFE5D6]/60 border border-[#DECDB8] space-y-4">
        <div className="flex justify-between items-center">
          <div className="h-5 w-48 bg-[#DFCBB5] rounded-xl"></div>
          <div className="h-4 w-28 bg-[#DECDB8] rounded-full"></div>
        </div>
        <div className="h-64 rounded-2xl bg-[#E6D8C4]/60 flex items-center justify-center">
          <Coffee className="w-8 h-8 text-[#C79A4B]/40 animate-bounce" />
        </div>
      </div>
    </div>
  );
}
