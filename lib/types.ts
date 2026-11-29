export interface MenuItem {
  id: string;
  code?: string;
  name: string;
  category: 'Coffee' | 'Non-Coffee' | 'Snacks' | 'Merchandise';
  price: number;
  image: string;
  description: string;
  tags?: string[];
  isBestSeller?: boolean;
  isAvailable?: boolean;
  temperature?: 'Cold' | 'Hot' | 'Both';
  options?: {
    sugarLevels?: string[];
    sizes?: { name: string; priceDelta: number }[];
    milks?: { name: string; priceDelta: number }[];
    iceLevels?: string[];
  };
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  quantity: number;
  sugarLevel?: string;
  size?: string;
  milk?: string;
  iceLevel?: string;
  specialInstructions?: string;
  unitPrice: number;
  itemTotal: number;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName?: string;
  table: string;
  floor: string;
  tableId?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  deliveryFee?: number;
  deliveryOption?: 'pickup' | 'delivery';
  total: number;
  totalAmount?: number;
  paymentMethod: 'online' | 'cashier';
  paymentStatus: 'paid' | 'pending';
  status: 'received' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  estimatedMinutes: number;
  baristaName?: string;
  notes?: string;
  createdAt: string;
  promoCode?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'barista';
  text: string;
  time: string;
}

export interface TableInfo {
  id: string;
  name: string;
  floor: string;
  area: string;
  capacity?: number;
  status?: 'available' | 'occupied' | 'reserved' | 'needs_cleaning';
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  favorites: string[];
  current_table_id: string | null;
}
