import type { SupabaseClient } from '@supabase/supabase-js';
import type { MenuItem, TableInfo, Order } from './types';
import { DEFAULT_MENU_ITEMS, DEFAULT_TABLES, DEFAULT_ORDERS } from './default-data';

// --- Row shapes from Postgres ---

type MenuItemRow = {
  id: string;
  name: string;
  category: MenuItem['category'];
  price: number;
  image: string;
  description: string;
  tags: string[] | null;
  is_best_seller: boolean | null;
  is_available: boolean | null;
  temperature: MenuItem['temperature'] | null;
  options: MenuItem['options'] | null;
};

type TableRow = {
  id: string;
  name: string;
  floor: string;
  area: string;
  capacity?: number | null;
  status?: TableInfo['status'] | null;
};

type OrderRow = {
  id: string;
  order_number: string;
  customer_name?: string | null;
  table_id: string;
  table_name: string;
  floor: string;
  items: Order['items'];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment_method: Order['paymentMethod'];
  payment_status: Order['paymentStatus'];
  status: Order['status'];
  estimated_minutes: number;
  barista_name?: string | null;
  notes?: string | null;
  created_at: string;
  promo_code: string | null;
};

// --- Menu Availability Sync Helpers ---
const UNAVAILABLE_STORAGE_KEY = 'senyap_kopi_unavailable_items';

export function getUnavailableItemIds(cookieString?: string): string[] {
  if (typeof window === 'undefined') {
    if (cookieString) {
      try {
        const match = cookieString.match(/senyap_kopi_unavailable_items=([^;]+)/);
        if (match && match[1]) {
          return JSON.parse(decodeURIComponent(match[1]));
        }
      } catch {}
    }
    return [];
  }
  try {
    const stored = localStorage.getItem(UNAVAILABLE_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
    const match = document.cookie.match(/senyap_kopi_unavailable_items=([^;]+)/);
    if (match && match[1]) {
      return JSON.parse(decodeURIComponent(match[1]));
    }
  } catch {
    return [];
  }
  return [];
}

export function setItemAvailability(id: string, isAvailable: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    let ids = getUnavailableItemIds();
    if (!isAvailable) {
      if (!ids.includes(id)) ids.push(id);
    } else {
      ids = ids.filter((item) => item !== id);
    }
    const val = JSON.stringify(ids);
    localStorage.setItem(UNAVAILABLE_STORAGE_KEY, val);
    document.cookie = `${UNAVAILABLE_STORAGE_KEY}=${encodeURIComponent(val)}; path=/; max-age=31536000; SameSite=Lax`;
    window.dispatchEvent(
      new CustomEvent('senyap_kopi_menu_availability_changed', {
        detail: { id, isAvailable, allUnavailableIds: ids },
      })
    );
  } catch (e) {
    console.warn('Storage setItemAvailability error:', e);
  }
}

// --- Mappers: DB row -> App Type ---

function mapMenuItem(row: MenuItemRow, cookieString?: string): MenuItem {
  const unavailableIds = getUnavailableItemIds(cookieString);
  const isAvailableFromDb =
    row.is_available !== undefined && row.is_available !== null ? row.is_available : true;
  const isAvailable = unavailableIds.includes(row.id) ? false : isAvailableFromDb;

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: row.price,
    image: row.image,
    description: row.description,
    tags: row.tags ?? [],
    isBestSeller: row.is_best_seller ?? undefined,
    isAvailable,
    temperature: row.temperature ?? undefined,
    options: row.options ?? undefined,
  };
}

function mapTable(row: TableRow): TableInfo {
  return {
    id: row.id,
    name: row.name,
    floor: row.floor,
    area: row.area,
    capacity: row.capacity ?? 2,
    status: row.status ?? 'available',
  };
}

export function mapOrder(row: OrderRow): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name || 'Tamu',
    tableId: row.table_id,
    table: row.table_name,
    floor: row.floor,
    items: row.items ?? [],
    subtotal: row.subtotal,
    discount: row.discount,
    tax: row.tax,
    total: row.total,
    totalAmount: row.total,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    status: row.status,
    estimatedMinutes: row.estimated_minutes,
    baristaName: row.barista_name ?? undefined,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
    promoCode: row.promo_code ?? undefined,
  };
}

// Helper to detect if MySQL is the active database provider
export const isMysqlMode = (): boolean => {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_DATABASE_PROVIDER === 'mysql';
  }
  return process.env.DATABASE_PROVIDER === 'mysql';
};

// ============================================================
// 1. MENU ITEMS (CRUD)
// ============================================================

export async function getMenuItems(
  supabase?: SupabaseClient,
  cookieString?: string
): Promise<MenuItem[]> {
  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      try {
        const { getMenuItemsMysql } = await import('./mysql/queries');
        return await getMenuItemsMysql();
      } catch (err: any) {
        console.warn('getMenuItems MySQL server notice:', err?.message || err);
      }
    } else {
      try {
        const res = await fetch('/api/menu').then((r) => r.json());
        if (res.success && res.data) return res.data;
      } catch (err: any) {
        console.warn('getMenuItems MySQL client fetch notice:', err?.message || err);
      }
    }
  }

  if (supabase) {
    try {
      let { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('created_at', { ascending: true });

      if (error && (error.message.includes('created_at') || error.code === '42703')) {
        const retry = await supabase.from('menu_items').select('*');
        if (!retry.error && retry.data) {
          data = retry.data;
          error = null;
        }
      }

      if (!error && data && data.length > 0) {
        return (data as MenuItemRow[]).map((row) => mapMenuItem(row, cookieString));
      }
    } catch (err: any) {
      console.warn('getMenuItems Supabase notice:', err?.message || err);
    }
  }

  // Fallback to default items if DB is offline/empty
  const unavailableIds = getUnavailableItemIds(cookieString);
  return DEFAULT_MENU_ITEMS.map((item) => ({
    ...item,
    isAvailable: unavailableIds.includes(item.id) ? false : (item.isAvailable !== false),
  }));
}

export async function createMenuItem(
  supabase: SupabaseClient | undefined,
  item: Omit<MenuItem, 'id'> & { id?: string }
): Promise<MenuItem> {
  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      const { createMenuItemMysql } = await import('./mysql/queries');
      return createMenuItemMysql(item);
    } else {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      }).then((r) => r.json());
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Gagal menambahkan menu di MySQL');
    }
  }

  if (!supabase) throw new Error('Supabase client is not available');

  const newId = item.id || `cf-${Date.now()}`;
  const { data, error } = await supabase
    .from('menu_items')
    .insert({
      id: newId,
      name: item.name,
      category: item.category,
      price: item.price,
      image: item.image,
      description: item.description || '',
      tags: item.tags || [],
      is_best_seller: item.isBestSeller || false,
      is_available: item.isAvailable !== false,
      temperature: item.temperature || null,
      options: item.options || null,
    })
    .select('*')
    .single();

  if (error) throw error;
  return mapMenuItem(data as MenuItemRow);
}

export async function updateMenuItem(
  supabase: SupabaseClient | undefined,
  id: string,
  updates: Partial<MenuItem>
): Promise<MenuItem> {
  // Sync availability locally so all views react instantly
  if (updates.isAvailable !== undefined) {
    setItemAvailability(id, updates.isAvailable);
  }

  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      const { updateMenuItemMysql } = await import('./mysql/queries');
      return updateMenuItemMysql(id, updates);
    } else {
      const res = await fetch('/api/menu', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates }),
      }).then((r) => r.json());
      if (res.success && res.data) return res.data;
      return { id, ...updates } as MenuItem;
    }
  }

  if (!supabase) {
    return { id, ...updates } as MenuItem;
  }

  const payload: any = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.price !== undefined) payload.price = updates.price;
  if (updates.image !== undefined) payload.image = updates.image;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.tags !== undefined) payload.tags = updates.tags;
  if (updates.isBestSeller !== undefined) payload.is_best_seller = updates.isBestSeller;
  if (updates.isAvailable !== undefined) payload.is_available = updates.isAvailable;
  if (updates.temperature !== undefined) payload.temperature = updates.temperature;
  if (updates.options !== undefined) payload.options = updates.options;

  try {
    let res = await supabase.from('menu_items').update(payload).eq('id', id).select('*').single();

    if (res.error && (res.error.code === 'PGRST204' || res.error.message.includes('is_available'))) {
      const safePayload = { ...payload };
      delete safePayload.is_available;
      if (Object.keys(safePayload).length > 0) {
        res = await supabase.from('menu_items').update(safePayload).eq('id', id).select('*').single();
      } else {
        res = { data: { id, ...updates } as any, error: null } as any;
      }
    }

    if (res.data) {
      const mapped = mapMenuItem(res.data as MenuItemRow);
      if (updates.isAvailable !== undefined) mapped.isAvailable = updates.isAvailable;
      return mapped;
    }
  } catch (err) {
    console.warn('updateMenuItem DB notice:', err);
  }

  return {
    id,
    name: updates.name || '',
    category: updates.category || 'Coffee',
    price: updates.price || 0,
    image: updates.image || '',
    description: updates.description || '',
    tags: updates.tags || [],
    isAvailable: updates.isAvailable !== undefined ? updates.isAvailable : true,
  };
}

export async function deleteMenuItem(
  supabase: SupabaseClient | undefined,
  id: string
): Promise<boolean> {
  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      const { deleteMenuItemMysql } = await import('./mysql/queries');
      return deleteMenuItemMysql(id);
    } else {
      await fetch(`/api/menu?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      return true;
    }
  }

  if (!supabase) return true;
  const { error } = await supabase.from('menu_items').delete().eq('id', id);
  if (error) throw error;
  return true;
}

// ============================================================
// 2. TABLES (CRUD)
// ============================================================

export async function getTables(supabase?: SupabaseClient): Promise<TableInfo[]> {
  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      try {
        const { getTablesMysql } = await import('./mysql/queries');
        return await getTablesMysql();
      } catch (err: any) {
        console.warn('getTables MySQL server notice:', err?.message || err);
      }
    } else {
      try {
        const res = await fetch('/api/tables').then((r) => r.json());
        if (res.success && res.data) return res.data;
      } catch (err: any) {
        console.warn('getTables MySQL client fetch notice:', err?.message || err);
      }
    }
  }

  if (supabase) {
    try {
      const { data, error } = await supabase.from('tables').select('*').order('id');
      if (!error && data && data.length > 0) {
        return (data as TableRow[]).map(mapTable);
      }
    } catch (err: any) {
      console.warn('getTables fallback active:', err?.message || err);
    }
  }
  return DEFAULT_TABLES;
}

export async function updateTableStatus(
  supabase: SupabaseClient | undefined,
  id: string,
  status: TableInfo['status']
): Promise<void> {
  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      const { updateTableStatusMysql } = await import('./mysql/queries');
      return updateTableStatusMysql(id, status);
    } else {
      await fetch('/api/tables', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      return;
    }
  }

  if (!supabase) return;
  const { error } = await supabase.from('tables').update({ status }).eq('id', id);
  if (error) throw error;
}

// ============================================================
// 3. ORDERS (CRUD, RESET & REALTIME)
// ============================================================

const RESET_STORAGE_KEY = 'senyap_kopi_sales_reset_timestamp';

export function getSalesResetTimestamp(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(RESET_STORAGE_KEY);
}

export function setSalesResetTimestamp(isoTime: string = new Date().toISOString()): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(RESET_STORAGE_KEY, isoTime);
  window.dispatchEvent(new CustomEvent('senyap_kopi_sales_reset', { detail: isoTime }));
}

export function clearSalesResetTimestamp(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(RESET_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent('senyap_kopi_sales_reset', { detail: null }));
}

export const LOCAL_ORDERS_KEY = 'senyap_kopi_local_orders';
export const NEW_ORDER_EVENT_KEY = 'senyap_kopi_new_order_event';

export function getLocalOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveLocalOrder(order: Order): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getLocalOrders();
    const updated = [
      order,
      ...current.filter((o) => o.id !== order.id && o.orderNumber !== order.orderNumber),
    ];
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updated));
  } catch {}
}

export function updateLocalOrder(orderId: string, updates: Partial<Order>): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getLocalOrders();
    const cleanId = orderId ? orderId.replace(/^#+/, '') : '';
    let matched = false;
    const updated = current.map((ord) => {
      const match =
        ord.id === orderId ||
        ord.orderNumber === orderId ||
        (cleanId.length > 0 && (
          ord.id.replace(/^#+/, '') === cleanId ||
          (ord.orderNumber && ord.orderNumber.replace(/^#+/, '') === cleanId)
        ));
      if (match) {
        matched = true;
        return { ...ord, ...updates };
      }
      return ord;
    });

    if (!matched && updates.orderNumber && updates.items) {
      updated.push({ ...(updates as Order), id: orderId });
    }

    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updated));
  } catch {}
}

export function broadcastNewOrder(order: Order): void {
  if (typeof window === 'undefined') return;
  try {
    saveLocalOrder(order);
    window.dispatchEvent(new CustomEvent('senyap_kopi_new_order', { detail: order }));
    localStorage.setItem(
      NEW_ORDER_EVENT_KEY,
      JSON.stringify({ order, timestamp: Date.now() })
    );
    if ('BroadcastChannel' in window) {
      const bc = new BroadcastChannel('senyap_kopi_orders_channel');
      bc.postMessage({ type: 'NEW_ORDER', order });
      bc.close();
    }
  } catch (e) {
    console.warn('broadcastNewOrder notice:', e);
  }
}

export async function clearAllOrders(supabase?: SupabaseClient): Promise<boolean> {
  // 1. Mark local reset timestamp immediately so reports zero out
  setSalesResetTimestamp(new Date().toISOString());

  // 2. Clear local storage orders
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(LOCAL_ORDERS_KEY);
    } catch {}
  }

  // 3. MySQL mode
  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      try {
        const { clearAllOrdersMysql } = await import('./mysql/queries');
        return await clearAllOrdersMysql();
      } catch (e) {
        console.warn('clearAllOrders MySQL notice:', e);
      }
    } else {
      try {
        await fetch('/api/orders', { method: 'DELETE' });
      } catch (e) {
        console.warn('clearAllOrders MySQL client notice:', e);
      }
      return true;
    }
  }

  // 4. Try deleting from Supabase
  if (supabase) {
    try {
      const { error } = await supabase
        .from('orders')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');
      if (error) {
        console.warn('Supabase delete orders notice:', error.message);
      }
    } catch (e) {
      console.warn('Error clearing orders from DB:', e);
    }
  }
  return true;
}

export async function getOrders(
  supabase: SupabaseClient | undefined,
  sessionId: string
): Promise<Order[]> {
  let dbOrders: Order[] = [];

  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      try {
        const { getOrdersMysql } = await import('./mysql/queries');
        dbOrders = await getOrdersMysql(sessionId);
      } catch (err: any) {
        console.warn('getOrders MySQL notice:', err?.message || err);
      }
    } else {
      try {
        const res = await fetch(`/api/orders?sessionId=${encodeURIComponent(sessionId)}`).then((r) => r.json());
        if (res.success && res.data) dbOrders = res.data;
      } catch (err: any) {
        console.warn('getOrders MySQL client notice:', err?.message || err);
      }
    }
  } else if (supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        dbOrders = (data as OrderRow[]).map(mapOrder);
      }
    } catch (err: any) {
      console.warn('getOrders DB notice:', err?.message || err);
    }
  }

  const localOrders = getLocalOrders();
  const sessionOrders = localOrders.filter((o: any) => o.session_id === sessionId || !o.session_id);

  let merged = Array.from(
    new Map([...sessionOrders, ...dbOrders].map((o) => [o.id, o])).values()
  );

  const resetTime = getSalesResetTimestamp();
  if (resetTime) {
    const resetDate = new Date(resetTime).getTime();
    merged = merged.filter((o) => new Date(o.createdAt).getTime() >= resetDate);
  }
  return merged;
}

export async function getAllOrders(supabase?: SupabaseClient): Promise<Order[]> {
  let dbOrders: Order[] = [];

  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      try {
        const { getAllOrdersMysql } = await import('./mysql/queries');
        dbOrders = await getAllOrdersMysql();
      } catch (err: any) {
        console.warn('getAllOrders MySQL notice:', err?.message || err);
      }
    } else {
      try {
        const res = await fetch('/api/orders').then((r) => r.json());
        if (res.success && res.data) dbOrders = res.data;
      } catch (err: any) {
        console.warn('getAllOrders MySQL client notice:', err?.message || err);
      }
    }
  } else if (supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        dbOrders = (data as OrderRow[]).map(mapOrder);
      }
    } catch (err: any) {
      console.warn('getAllOrders DB notice:', err?.message || err);
    }
  }

  const localOrders = getLocalOrders();
  const mergedMap = new Map<string, Order>();

  // 1. Masukkan pesanan lokal terlebih dahulu sebagai basis/offline fallback
  for (const o of localOrders) {
    if (o.id) mergedMap.set(o.id, o);
    if (o.orderNumber) mergedMap.set(o.orderNumber, o);
  }

  // 2. Masukkan pesanan basis data (MySQL / Supabase) KEDUA agar data DB resmi selalu menang/override!
  for (const o of dbOrders) {
    if (o.id) mergedMap.set(o.id, o);
    if (o.orderNumber) mergedMap.set(o.orderNumber, o);

    // Sinkronkan data DB terbaru kembali ke cache lokal agar tidak pernah bentrok
    updateLocalOrder(o.id, o);
    if (o.orderNumber) {
      updateLocalOrder(o.orderNumber, o);
    }
  }

  let allOrders = Array.from(new Set(mergedMap.values()));

  if (allOrders.length === 0) {
    allOrders = [...DEFAULT_ORDERS];
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(DEFAULT_ORDERS));
      } catch {}
    }
  }

  const resetTime = getSalesResetTimestamp();
  if (resetTime) {
    const resetDate = new Date(resetTime).getTime();
    allOrders = allOrders.filter((o) => new Date(o.createdAt).getTime() >= resetDate);
  }

  allOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return allOrders;
}

export async function createOrder(
  supabase: SupabaseClient | undefined,
  sessionId: string,
  tableId: string,
  order: Order
): Promise<Order> {
  // Broadcast and store locally immediately so all open tabs receive it in 0ms!
  broadcastNewOrder(order);

  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      try {
        const { createOrderMysql } = await import('./mysql/queries');
        return await createOrderMysql(sessionId, tableId, order);
      } catch (err) {
        console.warn('createOrder MySQL server error:', err);
      }
    } else {
      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, tableId, order }),
        }).then((r) => r.json());
        if (res.success && res.data) {
          saveLocalOrder(res.data);
          return res.data;
        }
      } catch (e) {
        console.warn('createOrder MySQL client notice:', e);
      }
      return order;
    }
  }

  if (supabase) {
    try {
      const validId = order.id && order.id.includes('-') && order.id.length === 36 ? order.id : undefined;
      const fullPayload: any = {
        id: validId,
        session_id: sessionId,
        table_id: tableId,
        order_number: order.orderNumber,
        customer_name: (order.customerName || 'Tamu').trim(),
        table_name: order.table,
        floor: order.floor,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        tax: order.tax,
        total: order.total,
        payment_method: order.paymentMethod,
        payment_status: order.paymentStatus,
        status: order.status,
        estimated_minutes: order.estimatedMinutes || 5,
        barista_name: order.baristaName || 'Barista Ari',
        notes: order.notes || null,
        promo_code: order.promoCode ?? null,
      };

      let res = await supabase.from('orders').insert(fullPayload).select('*').single();

      if (res.error && (res.error.message.includes('barista_name') || res.error.message.includes('notes') || res.error.message.includes('customer_name') || res.error.code === 'PGRST204')) {
        const safePayload = { ...fullPayload };
        delete safePayload.barista_name;
        delete safePayload.notes;
        delete safePayload.customer_name;
        res = await supabase.from('orders').insert(safePayload).select('*').single();
      }

      if (res.error && (res.error.code === '23503' || res.error.message.includes('foreign key'))) {
        const safePayload = { ...fullPayload, table_id: 'mb-04' };
        delete safePayload.barista_name;
        delete safePayload.notes;
        delete safePayload.customer_name;
        res = await supabase.from('orders').insert(safePayload).select('*').single();
      }

      if (res.data) {
        const mapped = mapOrder(res.data as OrderRow);
        saveLocalOrder(mapped);
        return mapped;
      }
    } catch (err) {
      console.warn('createOrder Supabase notice (persisted to local):', err);
    }
  }

  return order;
}

export const ORDER_STATUS_SYNC_KEY = 'senyap_kopi_order_status_sync';

export interface OrderStatusSyncPayload {
  id: string;
  orderNumber?: string;
  status?: Order['status'];
  paymentStatus?: Order['paymentStatus'];
  baristaName?: string;
  timestamp: number;
}

export function broadcastOrderStatusChange(payload: {
  id: string;
  orderNumber?: string;
  status?: Order['status'];
  paymentStatus?: Order['paymentStatus'];
  baristaName?: string;
}): void {
  if (typeof window === 'undefined') return;
  try {
    const data: OrderStatusSyncPayload = {
      id: payload.id,
      orderNumber: payload.orderNumber,
      status: payload.status,
      paymentStatus: payload.paymentStatus,
      baristaName: payload.baristaName,
      timestamp: Date.now(),
    };
    const json = JSON.stringify(data);
    localStorage.setItem(ORDER_STATUS_SYNC_KEY, json);
    window.dispatchEvent(new CustomEvent('senyap_kopi_order_status_changed', { detail: data }));
    if ('BroadcastChannel' in window) {
      const bc = new BroadcastChannel('senyap_kopi_orders_channel');
      bc.postMessage(data);
      bc.close();
    }
  } catch (e) {
    console.warn('broadcastOrderStatusChange error:', e);
  }
}

export async function updateOrderStatus(
  supabase: SupabaseClient | undefined,
  orderId: string,
  status: Order['status'],
  baristaName?: string,
  orderNumber?: string
): Promise<void> {
  // 1. Perbarui cache lokal seketika (0ms) agar saat interval polling berjalan, status tidak mental balik
  updateLocalOrder(orderId, { status, baristaName });
  if (orderNumber) {
    updateLocalOrder(orderNumber, { status, baristaName });
  }

  // 2. Broadcast immediately (0ms) so customer window updates in real-time
  broadcastOrderStatusChange({ id: orderId, orderNumber, status, baristaName });

  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      try {
        const { updateOrderStatusMysql } = await import('./mysql/queries');
        return await updateOrderStatusMysql(orderId, status, baristaName, orderNumber);
      } catch (err) {
        console.warn('updateOrderStatus MySQL server error:', err);
      }
    } else {
      try {
        await fetch('/api/orders', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, status, baristaName, orderNumber }),
        });
      } catch (e) {
        console.warn('updateOrderStatus MySQL client notice:', e);
      }
      return;
    }
  }

  if (!supabase) return;

  const payload: any = { status };
  if (baristaName) payload.barista_name = baristaName;

  let { error } = await supabase.from('orders').update(payload).eq('id', orderId);
  
  // If barista_name column doesn't exist, retry without it
  if (error && (error.message.includes('barista_name') || error.code === 'PGRST204')) {
    const res = await supabase.from('orders').update({ status }).eq('id', orderId);
    error = res.error;
  }

  if (error) {
    // Also try matching by order_number if id is a display string (like '#SK-8429')
    const { error: err2 } = await supabase.from('orders').update({ status }).eq('order_number', orderId);
    if (err2) {
      // Also try with or without '#' prefix
      const cleanNum = orderId.replace(/^#+/, '');
      await supabase.from('orders').update({ status }).eq('order_number', cleanNum);
    }
  }
}

export async function updateOrderPayment(
  supabase: SupabaseClient | undefined,
  orderId: string,
  paymentStatus: Order['paymentStatus'],
  paymentMethod?: Order['paymentMethod'],
  orderNumber?: string
): Promise<void> {
  // 1. Perbarui cache lokal seketika
  updateLocalOrder(orderId, { paymentStatus, paymentMethod });
  if (orderNumber) {
    updateLocalOrder(orderNumber, { paymentStatus, paymentMethod });
  }

  // 2. Broadcast immediately
  broadcastOrderStatusChange({ id: orderId, orderNumber, paymentStatus });

  if (isMysqlMode()) {
    if (typeof window === 'undefined') {
      try {
        const { updateOrderPaymentMysql } = await import('./mysql/queries');
        return await updateOrderPaymentMysql(orderId, paymentStatus, paymentMethod, orderNumber);
      } catch (err) {
        console.warn('updateOrderPayment MySQL server error:', err);
      }
    } else {
      try {
        await fetch('/api/orders', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, paymentStatus, paymentMethod, orderNumber }),
        });
      } catch (e) {
        console.warn('updateOrderPayment MySQL client notice:', e);
      }
      return;
    }
  }

  if (!supabase) return;

  const payload: any = { payment_status: paymentStatus };
  if (paymentMethod) payload.payment_method = paymentMethod;

  let { error } = await supabase.from('orders').update(payload).eq('id', orderId);
  if (error) {
    const { error: err2 } = await supabase.from('orders').update(payload).eq('order_number', orderId);
    if (err2) {
      const cleanNum = orderId.replace(/^#+/, '');
      await supabase.from('orders').update(payload).eq('order_number', cleanNum);
    }
  }
}