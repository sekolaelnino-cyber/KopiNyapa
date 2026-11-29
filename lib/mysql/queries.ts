import { query, execute } from './db';
import type { MenuItem, TableInfo, Order } from '@/lib/types';
import { DEFAULT_MENU_ITEMS, DEFAULT_TABLES, DEFAULT_ORDERS } from '@/lib/default-data';

// Helper parse JSON field safely
function safeJsonParse<T>(val: any, fallback: T): T {
  if (!val) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

// Mapper: MySQL row -> MenuItem
function mapMenuItemRow(row: any): MenuItem {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    image: row.image,
    description: row.description || '',
    tags: safeJsonParse<string[]>(row.tags, []),
    isBestSeller: Boolean(row.is_best_seller),
    isAvailable: row.is_available !== 0 && row.is_available !== false,
    temperature: row.temperature || undefined,
    options: safeJsonParse(row.options, undefined),
  };
}

// Mapper: MySQL row -> TableInfo
function mapTableRow(row: any): TableInfo {
  return {
    id: row.id,
    name: row.name,
    floor: row.floor,
    area: row.area || '',
    capacity: Number(row.capacity) || 2,
    status: row.status || 'available',
  };
}

// Mapper: MySQL row -> Order
function mapOrderRow(row: any): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name || 'Tamu',
    tableId: row.table_id,
    table: row.table_name,
    floor: row.floor,
    items: safeJsonParse<Order['items']>(row.items, []),
    subtotal: Number(row.subtotal) || 0,
    discount: Number(row.discount) || 0,
    tax: Number(row.tax) || 0,
    total: Number(row.total) || 0,
    totalAmount: Number(row.total) || 0,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    status: row.status,
    estimatedMinutes: Number(row.estimated_minutes) || 5,
    baristaName: row.barista_name || undefined,
    notes: row.notes || undefined,
    promoCode: row.promo_code || undefined,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
  };
}

// ============================================================
// 1. MENU ITEMS (MySQL)
// ============================================================

export async function getMenuItemsMysql(): Promise<MenuItem[]> {
  try {
    const rows = await query<any[]>('SELECT * FROM menu_items ORDER BY created_at ASC');
    if (rows && rows.length > 0) {
      return rows.map(mapMenuItemRow);
    }
  } catch (err: any) {
    console.warn('getMenuItemsMysql notice (falling back to default):', err?.message || err);
  }
  return DEFAULT_MENU_ITEMS;
}

export async function createMenuItemMysql(
  item: Omit<MenuItem, 'id'> & { id?: string }
): Promise<MenuItem> {
  const newId = item.id || `cf-${Date.now()}`;
  await execute(
    `INSERT INTO menu_items (id, name, category, price, image, description, tags, is_best_seller, is_available, temperature, options)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      newId,
      item.name,
      item.category,
      item.price,
      item.image,
      item.description || '',
      JSON.stringify(item.tags || []),
      item.isBestSeller ? 1 : 0,
      item.isAvailable !== false ? 1 : 0,
      item.temperature || 'Both',
      item.options ? JSON.stringify(item.options) : null,
    ]
  );

  return {
    ...item,
    id: newId,
    description: item.description || '',
    tags: item.tags || [],
    isBestSeller: Boolean(item.isBestSeller),
    isAvailable: item.isAvailable !== false,
  };
}

export async function updateMenuItemMysql(
  id: string,
  updates: Partial<MenuItem>
): Promise<MenuItem> {
  const sets: string[] = [];
  const values: any[] = [];

  if (updates.name !== undefined) {
    sets.push('name = ?');
    values.push(updates.name);
  }
  if (updates.category !== undefined) {
    sets.push('category = ?');
    values.push(updates.category);
  }
  if (updates.price !== undefined) {
    sets.push('price = ?');
    values.push(updates.price);
  }
  if (updates.image !== undefined) {
    sets.push('image = ?');
    values.push(updates.image);
  }
  if (updates.description !== undefined) {
    sets.push('description = ?');
    values.push(updates.description);
  }
  if (updates.tags !== undefined) {
    sets.push('tags = ?');
    values.push(JSON.stringify(updates.tags));
  }
  if (updates.isBestSeller !== undefined) {
    sets.push('is_best_seller = ?');
    values.push(updates.isBestSeller ? 1 : 0);
  }
  if (updates.isAvailable !== undefined) {
    sets.push('is_available = ?');
    values.push(updates.isAvailable ? 1 : 0);
  }
  if (updates.temperature !== undefined) {
    sets.push('temperature = ?');
    values.push(updates.temperature);
  }
  if (updates.options !== undefined) {
    sets.push('options = ?');
    values.push(updates.options ? JSON.stringify(updates.options) : null);
  }

  if (sets.length > 0) {
    values.push(id);
    await execute(`UPDATE menu_items SET ${sets.join(', ')} WHERE id = ?`, values);
  }

  const [row] = await query<any[]>('SELECT * FROM menu_items WHERE id = ? LIMIT 1', [id]);
  return row ? mapMenuItemRow(row) : ({ id, ...updates } as MenuItem);
}

export async function deleteMenuItemMysql(id: string): Promise<boolean> {
  await execute('DELETE FROM menu_items WHERE id = ?', [id]);
  return true;
}

// ============================================================
// 2. TABLES (MySQL)
// ============================================================

export async function getTablesMysql(): Promise<TableInfo[]> {
  try {
    const rows = await query<any[]>('SELECT * FROM tables ORDER BY id ASC');
    if (rows && rows.length > 0) {
      return rows.map(mapTableRow);
    }
  } catch (err: any) {
    console.warn('getTablesMysql notice (falling back to default):', err?.message || err);
  }
  return DEFAULT_TABLES;
}

export async function updateTableStatusMysql(
  id: string,
  status: TableInfo['status']
): Promise<void> {
  await execute('UPDATE tables SET status = ? WHERE id = ?', [status, id]);
}

// ============================================================
// 3. ORDERS (MySQL)
// ============================================================

export async function getOrdersMysql(sessionId: string): Promise<Order[]> {
  try {
    const rows = await query<any[]>(
      'SELECT * FROM orders WHERE session_id = ? ORDER BY created_at DESC',
      [sessionId]
    );
    if (rows && rows.length > 0) {
      return rows.map(mapOrderRow);
    }
  } catch (err: any) {
    console.warn('getOrdersMysql notice:', err?.message || err);
  }
  return [];
}

export async function getAllOrdersMysql(): Promise<Order[]> {
  try {
    const rows = await query<any[]>('SELECT * FROM orders ORDER BY created_at DESC');
    if (rows && rows.length > 0) {
      return rows.map(mapOrderRow);
    }
  } catch (err: any) {
    console.warn('getAllOrdersMysql notice (falling back to default):', err?.message || err);
  }
  return DEFAULT_ORDERS;
}

export async function createOrderMysql(
  sessionId: string,
  tableId: string,
  order: Order
): Promise<Order> {
  const orderId = order.id || crypto.randomUUID();
  const customerName = (order.customerName || 'Tamu').trim();
  try {
    await execute(
      `INSERT INTO orders (
        id, session_id, table_id, order_number, customer_name, table_name, floor, items,
        subtotal, discount, tax, total, payment_method, payment_status,
        status, estimated_minutes, barista_name, notes, promo_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        sessionId,
        tableId,
        order.orderNumber,
        customerName,
        order.table,
        order.floor,
        JSON.stringify(order.items || []),
        order.subtotal || 0,
        order.discount || 0,
        order.tax || 0,
        order.total || 0,
        order.paymentMethod,
        order.paymentStatus,
        order.status,
        order.estimatedMinutes || 5,
        order.baristaName || 'Barista Ari',
        order.notes || null,
        order.promoCode || null,
      ]
    );
  } catch (err: any) {
    console.error('createOrderMysql error:', err?.message || err);
    throw err;
  }

  return { ...order, id: orderId, customerName };
}

export async function updateOrderStatusMysql(
  orderId: string,
  status: Order['status'],
  baristaName?: string,
  orderNumber?: string
): Promise<void> {
  const cleanId = orderId.replace(/^#+/, '');
  const cleanNum = (orderNumber || orderId).replace(/^#+/, '');
  if (baristaName) {
    await execute(
      `UPDATE orders SET status = ?, barista_name = ? 
       WHERE id = ? OR id = ? OR order_number = ? OR order_number = ? OR order_number = ? OR order_number = ?`,
      [status, baristaName, orderId, orderNumber || orderId, `#${cleanId}`, cleanId, `#${cleanNum}`, cleanNum]
    );
  } else {
    await execute(
      `UPDATE orders SET status = ? 
       WHERE id = ? OR id = ? OR order_number = ? OR order_number = ? OR order_number = ? OR order_number = ?`,
      [status, orderId, orderNumber || orderId, `#${cleanId}`, cleanId, `#${cleanNum}`, cleanNum]
    );
  }
}

export async function updateOrderPaymentMysql(
  orderId: string,
  paymentStatus: Order['paymentStatus'],
  paymentMethod?: Order['paymentMethod'],
  orderNumber?: string
): Promise<void> {
  const cleanId = orderId.replace(/^#+/, '');
  const cleanNum = (orderNumber || orderId).replace(/^#+/, '');
  if (paymentMethod) {
    await execute(
      `UPDATE orders SET payment_status = ?, payment_method = ? 
       WHERE id = ? OR id = ? OR order_number = ? OR order_number = ? OR order_number = ? OR order_number = ?`,
      [paymentStatus, paymentMethod, orderId, orderNumber || orderId, `#${cleanId}`, cleanId, `#${cleanNum}`, cleanNum]
    );
  } else {
    await execute(
      `UPDATE orders SET payment_status = ? 
       WHERE id = ? OR id = ? OR order_number = ? OR order_number = ? OR order_number = ? OR order_number = ?`,
      [paymentStatus, orderId, orderNumber || orderId, `#${cleanId}`, cleanId, `#${cleanNum}`, cleanNum]
    );
  }
}

export async function clearAllOrdersMysql(): Promise<boolean> {
  await execute('DELETE FROM orders');
  return true;
}

// ============================================================
// 4. STAFF AUTH (MySQL)
// ============================================================

export async function staffLoginMysql(email: string, passwordPlain: string) {
  try {
    const { createHash } = await import('crypto');
    const hashed = createHash('sha256').update(passwordPlain).digest('hex');
    const rows = await query<any[]>(
      'SELECT id, name, email, role, password FROM staff WHERE email = ? LIMIT 1',
      [email]
    );
    if (rows && rows.length > 0) {
      const dbPass = rows[0].password;
      // Mendukung pencocokan password baik plaintext maupun hash SHA-256
      if (dbPass === passwordPlain || dbPass === hashed) {
        const { password, ...staffInfo } = rows[0];
        return { success: true, staff: staffInfo };
      }
    }
  } catch (err: any) {
    console.warn('staffLoginMysql notice:', err?.message || err);
  }
  return { success: false, error: 'Email atau password salah' };
}
