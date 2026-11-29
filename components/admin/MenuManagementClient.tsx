'use client';

import { useState, useEffect, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, isMysqlMode } from '@/lib/queries';
import { MenuItem } from '@/lib/types';
import {
  Coffee,
  Plus,
  Search,
  CheckCircle2,
  X,
  Edit2,
  Trash2,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  PackageCheck,
  Flame,
  Check,
  ArrowUpDown,
  Filter,
} from 'lucide-react';

interface MenuItemData {
  id: string;
  code: string;
  name: string;
  category: 'Coffee' | 'Non-Coffee' | 'Kudapan & Pastry' | 'Merchandise';
  badgeTag?: string;
  badgeType?: 'signature' | 'limited' | 'single-origin' | 'tea' | 'baked' | 'out-of-stock';
  description: string;
  tagsText: string;
  price: number;
  optionsSummary: string;
  isAvailable: boolean;
  image: string;
}

const INITIAL_MENU_ITEMS: MenuItemData[] = [
  {
    id: '1',
    code: '#SK-CF-01',
    name: 'Senyap Oat Latte',
    category: 'Coffee',
    badgeTag: 'Signature',
    badgeType: 'signature',
    description: 'Double espresso blend with creamy oat milk and palm sugar hint.',
    tagsText: '#SK-CF-01 · Coffee · Hot / Iced',
    price: 38000,
    optionsSummary: '4 Opsi',
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '2',
    code: '#SK-CF-04',
    name: 'Kyoto Cold Brew',
    category: 'Coffee',
    badgeTag: 'Terbatas',
    badgeType: 'limited',
    description: '12-hour slow glass tower extraction, notes of dried fig & dark cocoa.',
    tagsText: '#SK-CF-04 · Coffee · Sisa 12 Botol Served',
    price: 42000,
    optionsSummary: '2 Opsi',
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '3',
    code: '#SK-CF-08',
    name: 'Flores Manggarai V60',
    category: 'Coffee',
    badgeTag: 'Single Origin',
    badgeType: 'single-origin',
    description: 'Light roast, Kartika variety, notes of jasmine, orange blossom & honey.',
    tagsText: '#SK-CF-08 · Coffee · Biji: 1.4 kg / Manual',
    price: 45000,
    optionsSummary: '3 Dripper',
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '4',
    code: '#SK-NC-02',
    name: 'Iced Dirty Matcha',
    category: 'Non-Coffee',
    badgeTag: 'Artisan Tea',
    badgeType: 'tea',
    description: 'Ceremonial Uji matcha layered with fresh milk and ristretto shot.',
    tagsText: '#SK-NC-02 · Non-Coffee · Bubuk: 850 gr / Cold',
    price: 42000,
    optionsSummary: '4 Opsi',
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '5',
    code: '#SK-SN-02',
    name: 'Butter Croissant',
    category: 'Kudapan & Pastry',
    badgeTag: 'Fresh Baked',
    badgeType: 'baked',
    description: 'French butter AOP Lescure, flaky golden layers, warm served.',
    tagsText: '#SK-SN-02 · Pastry · Tersedia: 8 pcs / Sore',
    price: 28000,
    optionsSummary: '1 Opsi',
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '6',
    code: '#SK-SN-05',
    name: 'Earl Grey Lavender Scone',
    category: 'Kudapan & Pastry',
    badgeTag: 'Stok Kosong',
    badgeType: 'out-of-stock',
    description: 'Infused bergamot tea scone with clotted cream and house strawberry jam.',
    tagsText: '#SK-SN-05 · Snacks & Pastry · Batch Habis',
    price: 30000,
    optionsSummary: 'Restock',
    isAvailable: false,
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=200&q=80',
  },
];

function mapDbToMenuData(it: MenuItem): MenuItemData {
  const catMapped = (it.category === 'Snacks' ? 'Kudapan & Pastry' : it.category) as any;
  const isAvail = it.isAvailable !== false;
  return {
    id: it.id,
    code: it.code || `#SK-${it.category.slice(0, 2).toUpperCase()}-${it.id.slice(-2)}`,
    name: it.name,
    category: catMapped,
    badgeTag: !isAvail ? 'Stok Kosong' : (it.isBestSeller ? 'Signature' : (it.tags && it.tags[0]) || 'Reguler'),
    badgeType: !isAvail ? 'out-of-stock' : (it.isBestSeller ? 'signature' : 'baked'),
    description: it.description,
    tagsText: `#SK-${it.category.slice(0, 2).toUpperCase()} · ${it.category} · ${isAvail ? 'Tersedia' : 'Stok Kosong'}`,
    price: it.price,
    optionsSummary: it.options ? `${Object.keys(it.options).length} Opsi` : 'Standard',
    isAvailable: isAvail,
    image: it.image || 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=200&q=80',
  };
}

export function MenuManagementClient() {
  const supabase = useMemo(() => createClient(), []);
  const [menuList, setMenuList] = useState<MenuItemData[]>(INITIAL_MENU_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'out_of_stock'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load from Supabase on mount & subscribe to Realtime updates
  useEffect(() => {
    async function loadDbMenu() {
      try {
        const dbItems = await getMenuItems(supabase);
        if (dbItems && dbItems.length > 0) {
          setMenuList(dbItems.map(mapDbToMenuData));
        }
      } catch (err) {
        console.warn('Gagal memuat menu dari Supabase, menggunakan data awal:', err);
      }
    }
    loadDbMenu();

    let channel: any;
    if (!isMysqlMode()) {
      channel = supabase
        .channel('admin-menu-mgmt-realtime')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'menu_items' },
          async () => {
            try {
              const dbItems = await getMenuItems(supabase);
              if (dbItems && dbItems.length > 0) {
                setMenuList(dbItems.map(mapDbToMenuData));
              }
            } catch (e) {
              console.warn('Realtime menu reload error:', e);
            }
          }
        )
        .subscribe();
    }

    const handleAvailabilityEvent = (e: any) => {
      const { id, isAvailable } = e.detail || {};
      if (id) {
        setMenuList((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  isAvailable,
                  badgeTag: isAvailable ? 'Tersedia' : 'Stok Kosong',
                  badgeType: isAvailable ? 'signature' : 'out-of-stock',
                  tagsText: `#SK-${item.category.slice(0, 2).toUpperCase()} · ${item.category} · ${isAvailable ? 'Tersedia' : 'Stok Kosong'}`,
                }
              : item
          )
        );
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'senyap_kopi_unavailable_items') {
        try {
          const unavailableIds = JSON.parse(e.newValue || '[]');
          setMenuList((prev) =>
            prev.map((item) => {
              const isAvail = !unavailableIds.includes(item.id);
              return {
                ...item,
                isAvailable: isAvail,
                badgeTag: isAvail ? 'Tersedia' : 'Stok Kosong',
                badgeType: isAvail ? 'signature' : 'out-of-stock',
                tagsText: `#SK-${item.category.slice(0, 2).toUpperCase()} · ${item.category} · ${isAvail ? 'Tersedia' : 'Stok Kosong'}`,
              };
            })
          );
        } catch {}
      }
    };

    window.addEventListener('senyap_kopi_menu_availability_changed', handleAvailabilityEvent);
    window.addEventListener('storage', handleStorage);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener('senyap_kopi_menu_availability_changed', handleAvailabilityEvent);
      window.removeEventListener('storage', handleStorage);
    };
  }, [supabase]);

  // Right Panel Drawer
  const [showRightDrawer, setShowRightDrawer] = useState(true);
  const [editingItem, setEditingItem] = useState<MenuItemData | null>(null);

  // Form Fields for Add / Edit
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<'Coffee' | 'Non-Coffee' | 'Kudapan & Pastry' | 'Merchandise'>('Coffee');
  const [formBadgeTag, setFormBadgeTag] = useState('Signature');
  const [formPrice, setFormPrice] = useState('38000');
  const [formDescription, setFormDescription] = useState('');
  const [formImage, setFormImage] = useState(
    'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=200&q=80'
  );

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Toggle availability switch
  const handleToggleAvailability = async (id: string) => {
    let nextState = false;
    setMenuList((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          nextState = !item.isAvailable;
          triggerToast(
            nextState
              ? `${item.name} sekarang berstatus Tersedia di Kasir & Pelanggan.`
              : `${item.name} sekarang dinonaktifkan (Stok Habis).`
          );
          return {
            ...item,
            isAvailable: nextState,
            badgeTag: nextState ? (item.badgeTag === 'Stok Kosong' ? 'Tersedia' : item.badgeTag) : 'Stok Kosong',
            badgeType: nextState ? 'signature' : 'out-of-stock',
            tagsText: `#SK-${item.category.slice(0, 2).toUpperCase()} · ${item.category} · ${nextState ? 'Tersedia' : 'Stok Kosong'}`,
          };
        }
        return item;
      })
    );

    try {
      await updateMenuItem(supabase, id, { isAvailable: nextState });
    } catch (err) {
      console.warn('Toggle availability Supabase error:', err);
    }
  };

  const handleDeleteItem = async (id: string, name: string) => {
    setMenuList((prev) => prev.filter((it) => it.id !== id));
    triggerToast(`${name} berhasil dihapus dari basis data.`);
    try {
      await deleteMenuItem(supabase, id);
    } catch (err) {
      console.warn('Delete menu Supabase error:', err);
    }
  };

  // Open Add new drawer
  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormName('');
    setFormCategory('Coffee');
    setFormBadgeTag('Signature');
    setFormPrice('38000');
    setFormDescription('');
    setShowRightDrawer(true);
  };

  // Open Edit existing drawer
  const handleOpenEdit = (item: MenuItemData) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormBadgeTag(item.badgeTag || 'Signature');
    setFormPrice(String(item.price));
    setFormDescription(item.description);
    setShowRightDrawer(true);
  };

  // Save / Publish item
  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      triggerToast('Nama racikan tidak boleh kosong.');
      return;
    }

    const priceNum = parseInt(formPrice.replace(/\D/g, ''), 10) || 0;
    const dbCategory = formCategory === 'Kudapan & Pastry' ? 'Snacks' : formCategory;

    if (editingItem) {
      // Update existing
      setMenuList((prev) =>
        prev.map((it) =>
          it.id === editingItem.id
            ? {
                ...it,
                name: formName,
                category: formCategory,
                badgeTag: formBadgeTag,
                price: priceNum,
                description: formDescription,
              }
            : it
        )
      );
      triggerToast(`Perubahan pada ${formName} berhasil disimpan ke basis data!`);

      try {
        await updateMenuItem(supabase, editingItem.id, {
          name: formName,
          category: dbCategory as any,
          price: priceNum,
          description: formDescription,
        });
      } catch (err) {
        console.warn('Update menu Supabase gagal:', err);
      }
    } else {
      // Add new
      const newId = `cf-${Date.now()}`;
      const newItem: MenuItemData = {
        id: newId,
        code: `#SK-CF-${Math.floor(Math.random() * 90 + 10)}`,
        name: formName,
        category: formCategory,
        badgeTag: formBadgeTag,
        badgeType: 'signature',
        description: formDescription || 'Racikan istimewa Kopi Nyapa.',
        tagsText: `#SK-${formCategory.slice(0, 2).toUpperCase()} · ${formCategory} · Tersedia`,
        price: priceNum,
        optionsSummary: '3 Opsi',
        isAvailable: true,
        image: formImage,
      };
      setMenuList((prev) => [newItem, ...prev]);
      triggerToast(`Racikan baru ${formName} berhasil disimpan ke Supabase & Pelanggan!`);

      try {
        await createMenuItem(supabase, {
          id: newId,
          name: formName,
          category: dbCategory as any,
          price: priceNum,
          description: formDescription,
          image: formImage,
          tags: formBadgeTag ? [formBadgeTag] : [],
          isAvailable: true,
          isBestSeller: formBadgeTag.toLowerCase().includes('signature'),
        });
      } catch (err) {
        console.warn('Insert menu Supabase gagal:', err);
      }
    }
  };

  // Filter items
  const filteredList = menuList.filter((item) => {
    if (selectedCategory !== 'Semua') {
      if (selectedCategory === 'Coffee' && item.category !== 'Coffee') return false;
      if (selectedCategory === 'Non-Coffee' && item.category !== 'Non-Coffee') return false;
      if (selectedCategory === 'Kudapan & Pastry' && item.category !== 'Kudapan & Pastry') return false;
      if (selectedCategory === 'Merchandise' && item.category !== 'Merchandise') return false;
    }
    if (statusFilter === 'available' && !item.isAvailable) return false;
    if (statusFilter === 'out_of_stock' && item.isAvailable) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="max-w-[1340px] mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#3D2B1F] text-[#F7F1E8] shadow-2xl border border-[#C79A4B]/50 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-[#C79A4B]" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP HEADER & METRIC STATS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[#DFCBB5]/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#C79A4B]"></span>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#B3873B]">
              Katalog Produk &amp; Kustomisasi Racikan
            </span>
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#302116]">
            Manajemen Menu &amp; Seduhan
          </h1>
          <p className="text-xs text-[#7A6A5B] mt-1 max-w-2xl leading-relaxed">
            Kelola racikan kopi, kudapan lezat, stok ketersediaan, serta penyesuaian kustomisasi rasa secara real-time untuk POS Kasir dan Buku Tamu Digital.
          </p>
        </div>

        {/* 3 Right Stat Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] shadow-sm">
            <span>Total Menu: 38 Item</span>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#8C6222] shadow-sm">
            <span>Andalan: 8 Item</span>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FDE8E8] border border-[#F8CACA] text-xs font-semibold text-rose-800 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-rose-600"></span>
            <span>Stok Habis: 3 Item</span>
          </div>
        </div>
      </div>

      {/* 2. ACTION BAR: CATEGORY PILLS, DROPDOWNS & ADD BUTTON */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {['Semua (38)', 'Coffee (18)', 'Non-Coffee (10)', 'Kudapan & Pastry (7)', 'Merchandise (3)'].map(
            (cat) => {
              const cleanName = cat.split(' ')[0];
              const isActive =
                (cleanName === 'Semua' && selectedCategory === 'Semua') ||
                selectedCategory === cleanName;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cleanName)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#3D2B1F] text-[#F7F1E8] shadow-sm'
                      : 'bg-[#EDE4D5] text-[#5A4535] hover:bg-[#E3D8C7] border border-[#DFCBB5]'
                  }`}
                >
                  {cat}
                </button>
              );
            }
          )}
        </div>

        {/* Filters and Add Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status filter dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-1.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-medium text-[#302116] focus:outline-none"
          >
            <option value="all">Status: Semua Status</option>
            <option value="available">Status: Tersedia Saja</option>
            <option value="out_of_stock">Status: Stok Habis Saja</option>
          </select>

          {/* Sort */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-medium text-[#302116]">
            <span>Urutan: Paling Laris</span>
            <ArrowUpDown className="w-3.5 h-3.5 text-[#7A6A5B]" />
          </div>

          {/* Add button */}
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#3D2B1F] hover:bg-[#4E3728] text-xs font-semibold text-[#F7F1E8] shadow-sm transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 text-[#C79A4B]" />
            <span>Tambah Menu Baru</span>
          </button>
        </div>
      </div>

      {/* 3. MAIN CONTENT: TABLE LIST (LEFT) + ADD / EDIT DRAWER (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: MENU ITEMS LIST (7 or 12 Cols depending on drawer) */}
        <div className={`${showRightDrawer ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
          {/* Column headers (Shown when drawer is closed for perfect column alignment) */}
          {!showRightDrawer && (
            <div className="hidden xl:flex items-center justify-between px-6 py-2 text-[11px] font-bold uppercase tracking-wider text-[#8C7662]">
              <div>Racikan &amp; Detail Menu</div>
              <div className="flex items-center gap-6">
                <span className="w-24 text-right">Harga Dasar</span>
                <span className="w-36 text-center">Status Stok</span>
                <span className="w-24 text-center">Opsi</span>
                <span className="w-20 text-right">Kelola</span>
              </div>
            </div>
          )}

          {/* Card Rows */}
          {filteredList.map((item) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 rounded-3xl border transition-all shadow-sm ${
                item.isAvailable
                  ? 'bg-[#EFE5D6] border-[#DECDB8] hover:border-[#C79A4B]/50'
                  : 'bg-[#EDE4D5]/70 border-[#DECDB8] opacity-85'
              }`}
            >
              <div className={`flex flex-col ${showRightDrawer ? '' : 'xl:flex-row xl:items-center'} justify-between gap-4`}>
                {/* 1. Racikan & Detail (Full width when drawer is open, preventing squishing or title truncation) */}
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-[#DECDB8] shrink-0 shadow-sm mt-0.5"
                  />
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-serif text-base font-bold text-[#302116]">
                        {item.name}
                      </h3>
                      {item.badgeTag && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.badgeType === 'signature'
                              ? 'bg-[#E5D4B8] text-[#8C6222] border border-[#D5BE9E]'
                              : item.badgeType === 'limited'
                              ? 'bg-amber-100 text-amber-900 border border-amber-200'
                              : item.badgeType === 'out-of-stock'
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : 'bg-[#FAF6F0] text-[#5A4535] border border-[#DECDB8]'
                          }`}
                        >
                          {item.badgeTag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#7A6A5B] leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                    <p className="text-[10px] text-[#8C7662] font-mono">
                      {item.tagsText}
                    </p>
                  </div>
                </div>

                {/* 2, 3, 4. Controls & Actions (Cleanly arranged and never squished or truncated) */}
                <div
                  className={`flex flex-wrap items-center justify-between ${
                    showRightDrawer
                      ? 'pt-3.5 border-t border-[#DFCBB5]/70'
                      : 'xl:justify-end xl:pt-0 xl:border-t-0 pt-3 border-t border-[#DFCBB5]/60'
                  } gap-3 sm:gap-4 shrink-0`}
                >
                  {/* Harga Dasar */}
                  <div className="text-left xl:text-right min-w-[90px] shrink-0">
                    <p className="font-serif text-base font-bold text-[#302116] whitespace-nowrap">
                      Rp {item.price.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[10px] text-[#8C7662] whitespace-nowrap">
                      {item.category === 'Coffee'
                        ? 'Seduhan Kopi'
                        : item.category === 'Non-Coffee'
                        ? 'Artisan Non-Kopi'
                        : item.category}
                    </p>
                  </div>

                  {/* Right Control Group: Switch Pill + Opsi + Edit/Trash */}
                  <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                    {/* Status Switch (Pill container to guarantee no truncation) */}
                    <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-[#EDE4D5] border border-[#DECDB8] shrink-0 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(item.id)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          item.isAvailable ? 'bg-[#3D2B1F]' : 'bg-[#C7B5A0]'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#FAF6F0] shadow-sm ring-0 transition duration-200 ease-in-out ${
                            item.isAvailable ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                      <span
                        className={`text-xs font-bold whitespace-nowrap ${
                          item.isAvailable ? 'text-[#302116]' : 'text-rose-700'
                        }`}
                      >
                        {item.isAvailable ? 'Tersedia' : 'Stok Kosong'}
                      </span>
                    </div>

                    {/* Opsi Button */}
                    <div className="shrink-0">
                      {item.isAvailable ? (
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#FAF6F0] border border-[#DECDB8] hover:bg-[#EAE0D0] text-xs font-semibold text-[#302116] transition-colors whitespace-nowrap shadow-2xs"
                        >
                          {item.optionsSummary}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleToggleAvailability(item.id)}
                          className="px-3.5 py-1.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold hover:bg-rose-100 transition-colors whitespace-nowrap shadow-2xs"
                        >
                          Restock
                        </button>
                      )}
                    </div>

                    {/* Edit & Delete Action Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-2 rounded-xl bg-[#FAF6F0] border border-[#DECDB8] hover:bg-[#EDE4D5] text-[#5A4535] hover:text-[#3D2B1F] transition-colors shadow-2xs"
                        title="Edit Racikan"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteItem(item.id, item.name)}
                        className="p-2 rounded-xl bg-[#FAF6F0] border border-[#DECDB8] hover:bg-rose-50 text-[#7A6A5B] hover:text-rose-700 hover:border-rose-200 transition-colors shadow-2xs"
                        title="Hapus Menu"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* 4. PAGINATION */}
          <div className="pt-4 flex items-center justify-between text-xs text-[#7A6A5B]">
            <p>Menampilkan {filteredList.length} dari 38 racikan seduhan</p>
            <div className="flex items-center gap-3">
              <button
                disabled
                className="p-1.5 rounded-xl border border-[#DFCBB5] opacity-50 cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-semibold text-[#302116]">Halaman 1 / 7</span>
              <button
                onClick={() => triggerToast('Beralih ke Halaman 2')}
                className="p-1.5 rounded-xl border border-[#DFCBB5] hover:bg-[#EDE4D5] text-[#302116]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: DRAWER / FORM "TAMBAH RACIKAN BARU" (4 Cols) */}
        {showRightDrawer && (
          <div className="lg:col-span-4 bg-[#FAF6F0] rounded-3xl p-6 border border-[#DECDB8] shadow-md space-y-5 sticky top-20 animate-in fade-in duration-200">
            {/* Header / Breadcrumb */}
            <div className="flex items-center justify-between border-b border-[#DFCBB5] pb-3">
              <div className="flex items-center gap-2 text-[11px] font-semibold">
                <span className="text-[#8C7662]">KATALOG MENU</span>
                <span className="text-[#A39281]">/</span>
                <span className="text-[#8C6222] font-bold">
                  {editingItem ? 'EDIT RACIKAN' : 'ENTRI RACIKAN BARU'}
                </span>
              </div>
              <button
                onClick={() => setShowRightDrawer(false)}
                className="p-1.5 rounded-full hover:bg-[#EDE4D5] text-[#7A6A5B]"
                title="Tutup Panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Title */}
            <div>
              <h2 className="font-serif text-2xl font-bold tracking-tight text-[#302116]">
                {editingItem ? 'Edit Racikan Menu' : 'Tambah Racikan Baru'}
              </h2>
              <p className="text-xs text-[#7A6A5B] mt-0.5">
                Konfigurasi profil seduhan, harga, dan opsi kustomisasi rasa.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveItem} className="space-y-4 text-xs">
              {/* Nama Seduhan */}
              <div>
                <label className="block text-[11px] font-bold text-[#7A6A5B] mb-1">
                  Nama Menu &amp; Seduhan:
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Senyap Cold Drip"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] focus:outline-none focus:ring-2 focus:ring-[#C79A4B]"
                />
              </div>

              {/* Kategori & Tag */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#7A6A5B] mb-1">
                    Kategori:
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] focus:outline-none"
                  >
                    <option value="Coffee">Coffee</option>
                    <option value="Non-Coffee">Non-Coffee</option>
                    <option value="Kudapan & Pastry">Kudapan &amp; Pastry</option>
                    <option value="Merchandise">Merchandise</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#7A6A5B] mb-1">
                    Badge Tag:
                  </label>
                  <select
                    value={formBadgeTag}
                    onChange={(e) => setFormBadgeTag(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs font-semibold text-[#302116] focus:outline-none"
                  >
                    <option value="Signature">Signature</option>
                    <option value="Single Origin">Single Origin</option>
                    <option value="Terbatas">Terbatas</option>
                    <option value="Artisan Tea">Artisan Tea</option>
                    <option value="Fresh Baked">Fresh Baked</option>
                  </select>
                </div>
              </div>

              {/* Harga Dasar */}
              <div>
                <label className="block text-[11px] font-bold text-[#7A6A5B] mb-1">
                  Harga Dasar (IDR):
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-serif font-bold text-[#7A6A5B]">
                    Rp
                  </span>
                  <input
                    type="text"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    required
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#EDE4D5] border border-[#DFCBB5] font-serif font-bold text-sm text-[#302116] focus:outline-none focus:ring-2 focus:ring-[#C79A4B]"
                  />
                </div>
              </div>

              {/* Deskripsi */}
              <div>
                <label className="block text-[11px] font-bold text-[#7A6A5B] mb-1">
                  Deskripsi Racikan / Tasting Notes:
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Karakter seduhan, notas rasa, biji kopi asal..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#EDE4D5] border border-[#DFCBB5] text-xs text-[#302116] focus:outline-none"
                ></textarea>
              </div>

              {/* Kustomisasi Opsi Pills preview */}
              <div className="p-3 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] space-y-2">
                <p className="font-bold text-[11px] text-[#302116]">
                  Kustomisasi Rasa Standar:
                </p>
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  <span className="px-2 py-0.5 rounded-md bg-[#FAF6F0] text-[#302116] font-medium border border-[#DECDB8]">
                    Suhu: Hot &amp; Iced
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#FAF6F0] text-[#302116] font-medium border border-[#DECDB8]">
                    Susu: Oat / Fresh
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#FAF6F0] text-[#302116] font-medium border border-[#DECDB8]">
                    Gula: 0% / 50% / 100%
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowRightDrawer(false);
                    triggerToast('Draf racikan disimpan sementara.');
                  }}
                  className="flex-1 py-2.5 rounded-2xl bg-[#EDE4D5] border border-[#DFCBB5] hover:bg-[#E3D8C7] text-xs font-semibold text-[#302116] transition-colors"
                >
                  Simpan Draf
                </button>

                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-2xl bg-[#3D2B1F] hover:bg-[#4E3728] text-xs font-semibold text-[#F7F1E8] shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 text-[#C79A4B] stroke-[3]" />
                  <span>Terbitkan ke Menu</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
