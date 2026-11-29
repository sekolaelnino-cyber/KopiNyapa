'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { createOrder, getMenuItems, getUnavailableItemIds, mapOrder } from '@/lib/queries';
import { MenuItem, CartItem, Order, TableInfo } from '@/lib/types';
import { Coffee, MessageSquare } from 'lucide-react';
import { Header } from './Header';
import { WelcomeScreen } from './WelcomeScreen';
import { MenuScreen } from './MenuScreen';
import { ProductDetailModal } from './ProductDetailModal';
import { CartReviewScreen } from './CartReviewScreen';
import { PaymentScreen } from './PaymentScreen';
import { OrderConfirmedScreen } from './OrderConfirmedScreen';
import { BaristaChatModal } from './BaristaChatModal';
import { DraggableBaristaChatButton } from './DraggableBaristaChatButton';
import { WifiModal } from './WifiModal';
import { DrawerMenu } from './DrawerMenu';
import { ScanRequiredScreen } from './ScanRequiredScreen';

type AppView = 'welcome' | 'menu' | 'cart' | 'payment' | 'confirmed';

interface OrderAppProps {
  sessionId: string;
  menuItems: MenuItem[];
  tables: TableInfo[];
  initialOrders: Order[];
  initialTableId: string;
  hasValidTable?: boolean;
}

// Robust UUID generator safe for HTTP, mobile browsers and non-secure contexts
function generateSafeUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    try {
      return crypto.randomUUID();
    } catch {}
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function OrderApp({
  sessionId,
  menuItems,
  tables,
  initialOrders,
  initialTableId,
  hasValidTable = false,
}: OrderAppProps) {
  const supabase = useMemo(() => createClient(), []);

  // Navigation & Screen state
  const [currentView, setCurrentView] = useState<AppView>('menu');
  const [isTableUnlocked, setIsTableUnlocked] = useState<boolean>(hasValidTable);
  const [menuItemsState, setMenuItemsState] = useState<MenuItem[]>(menuItems);
  const [currentTable, setCurrentTable] = useState<TableInfo>(
    tables.find((t) => t.id === initialTableId) || tables[0] || {
      id: 'table-04',
      name: 'Meja 04',
      floor: 'Lantai 1 - Area Utama',
      isOccupied: true,
      orderCount: 2,
    }
  );

  const initialSeedItem = menuItems[0];

  // Cart State (clean initial empty cart for fresh visitors)
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState<string>('');
  const [isQrScanned, setIsQrScanned] = useState<boolean>(hasValidTable);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('senyap_kopi_customer_name');
        if (saved) setCustomerName(saved);

        // Check if user opened via QR barcode parameter (?meja=... or ?table=...)
        const urlParams = new URLSearchParams(window.location.search);
        const mejaParam = urlParams.get('meja') || urlParams.get('table');
        if (mejaParam) {
          const q = mejaParam.trim().toLowerCase();
          const qNum = q.replace(/\D/g, '');
          let matched = tables.find((t) => {
            const tid = t.id.toLowerCase();
            const tname = t.name.toLowerCase();
            const num = tname.replace(/\D/g, '');
            return (
              tid === q ||
              tid === `table-${q}` ||
              tid === `mb-${q}` ||
              tid === `ma-${q}` ||
              tid === `sb-${q}` ||
              tname === q ||
              tname === `meja ${q}` ||
              tname === `meja bawah ${q}` ||
              tname === `mezanin atas ${q}` ||
              (qNum !== '' && num === qNum)
            );
          });
          if (!matched) {
            const isUpper = q.includes('ma') || q.includes('atas') || Number(qNum) >= 20;
            const isBar = q.includes('sb') || q.includes('bar');
            const dispNum = qNum ? qNum.padStart(2, '0') : q.toUpperCase();
            matched = {
              id: q.startsWith('mb-') || q.startsWith('ma-') || q.startsWith('sb-') ? q : `mb-${dispNum}`,
              name: isBar ? `Slow Bar ${dispNum}` : isUpper ? `Mezanin Atas ${dispNum}` : `Meja Bawah ${dispNum}`,
              floor: isBar ? 'Slow Bar' : isUpper ? 'Lantai 2' : 'Lantai 1',
              area: isBar ? 'Slow Bar Seduh Langsung' : isUpper ? 'Lantai 2 · Mezanin' : 'Lantai 1 · Area Meja',
              capacity: 4,
              status: 'occupied',
            };
          }
          setCurrentTable(matched);
          setIsQrScanned(true);
          setIsTableUnlocked(true);
        } else if (hasValidTable) {
          setIsQrScanned(true);
          setIsTableUnlocked(true);
        } else {
          setIsQrScanned(false);
          setIsTableUnlocked(false);
        }
      } catch {}
    }
  }, [tables, initialTableId, hasValidTable]);

  const handleCustomerNameChange = (name: string) => {
    setCustomerName(name);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('senyap_kopi_customer_name', name);
      } catch {}
    }
  };

  const [lastAddedName, setLastAddedName] = useState<string>('');

  // Promo Code State
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountPercent: number;
    discountFixed: number;
  } | null>(null);

  // Delivery / Service Option: Standar Restoran / Kafe (Selalu diantarkan langsung ke meja, Gratis)
  const [deliveryOption, setDeliveryOption] = useState<'pickup' | 'delivery'>('delivery');

  // Orders State (clean initial state: only real active orders from DB session)
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [activeOrder, setActiveOrder] = useState<Order | null>(
    initialOrders.find((o) => o.status !== 'completed' && o.status !== 'cancelled') ?? null
  );
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Modals State
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isWifiModalOpen, setIsWifiModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isBaristaChatOpen, setIsBaristaChatOpen] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([]);

  // Supabase Realtime Subscription for Orders & Menu
  useEffect(() => {
    // Immediately synchronize client-side unavailable items on mount
    const unavailable = getUnavailableItemIds();
    if (unavailable.length > 0) {
      setMenuItemsState((prev) =>
        prev.map((item) => ({
          ...item,
          isAvailable: !unavailable.includes(item.id),
        }))
      );
    }

    // Helper to match order by ID or order number (handling # prefix differences)
    const isOrderMatch = (order: Order | null, updateId: string, updateNum?: string) => {
      if (!order) return false;
      if (order.id === updateId) return true;
      if (updateNum) {
        const cleanA = (order.orderNumber || '').replace(/^#+/, '').trim().toLowerCase();
        const cleanB = updateNum.replace(/^#+/, '').trim().toLowerCase();
        if (cleanA && cleanA === cleanB) return true;
      }
      return false;
    };

    const applyOrderUpdate = (update: {
      id: string;
      orderNumber?: string;
      status?: Order['status'];
      paymentStatus?: Order['paymentStatus'];
      baristaName?: string;
    }) => {
      if (!update.id && !update.orderNumber) return;

      setActiveOrder((prev) => {
        if (isOrderMatch(prev, update.id, update.orderNumber)) {
          return {
            ...prev!,
            status: update.status || prev!.status,
            paymentStatus: update.paymentStatus || prev!.paymentStatus,
            baristaName: update.baristaName || prev!.baristaName,
          };
        }
        return prev;
      });

      setOrders((prev) =>
        prev.map((ord) => {
          if (isOrderMatch(ord, update.id, update.orderNumber)) {
            return {
              ...ord,
              status: update.status || ord.status,
              paymentStatus: update.paymentStatus || ord.paymentStatus,
              baristaName: update.baristaName || ord.baristaName,
            };
          }
          return ord;
        })
      );
    };

    const ordersChannel = supabase
      .channel('customer-orders-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'UPDATE' && payload.new) {
            const updated = payload.new as any;
            applyOrderUpdate({
              id: updated.id,
              orderNumber: updated.order_number,
              status: updated.status,
              paymentStatus: updated.payment_status,
              baristaName: updated.barista_name,
            });
          }
        }
      )
      .subscribe();

    const menuChannel = supabase
      .channel('customer-menu-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        async () => {
          try {
            const latest = await getMenuItems(supabase);
            if (latest && latest.length > 0) {
              setMenuItemsState(latest);
            }
          } catch (err) {
            console.warn('Realtime menu fetch error:', err);
          }
        }
      )
      .subscribe();

    const handleReset = () => {
      setOrders([]);
      setActiveOrder(null);
    };
    window.addEventListener('senyap_kopi_sales_reset', handleReset);

    const handleAvailabilityChange = (e: any) => {
      const { id, isAvailable } = e.detail || {};
      if (id) {
        setMenuItemsState((prev) =>
          prev.map((item) => (item.id === id ? { ...item, isAvailable } : item))
        );
      }
    };
    window.addEventListener('senyap_kopi_menu_availability_changed', handleAvailabilityChange);

    const handleOrderStatusChange = (e: any) => {
      if (e.detail) {
        applyOrderUpdate(e.detail);
      }
    };
    window.addEventListener('senyap_kopi_order_status_changed', handleOrderStatusChange);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'senyap_kopi_unavailable_items') {
        const unavailable = getUnavailableItemIds();
        setMenuItemsState((prev) =>
          prev.map((item) => ({
            ...item,
            isAvailable: !unavailable.includes(item.id),
          }))
        );
      } else if (e.key === 'senyap_kopi_order_status_sync' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          applyOrderUpdate(parsed);
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Cross-window BroadcastChannel for instant (0ms) communication
    let bc: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        bc = new BroadcastChannel('senyap_kopi_orders_channel');
        bc.onmessage = (event) => {
          if (event.data) {
            applyOrderUpdate(event.data);
          }
        };
      } catch {}
    }

    // Polling status pesanan aktif (setiap 5 detik, hanya saat tab sedang aktif)
    const pollInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setActiveOrder((current) => {
        if (
          current &&
          current.status !== 'completed' &&
          current.status !== 'cancelled'
        ) {
          const cleanNum = (current.orderNumber || '').replace(/^#+/, '');
          (async () => {
            try {
              if (process.env.NEXT_PUBLIC_DATABASE_PROVIDER === 'mysql') {
                const res = await fetch(`/api/orders?sessionId=${encodeURIComponent(sessionId)}`).then((r) => r.json());
                if (res.success && Array.isArray(res.data)) {
                  const matched = res.data.find(
                    (o: any) => o.id === current.id || o.orderNumber === current.orderNumber || o.orderNumber === `#${cleanNum}` || o.orderNumber === cleanNum
                  );
                  if (
                    matched &&
                    (matched.status !== current.status ||
                      matched.paymentStatus !== current.paymentStatus ||
                      matched.baristaName !== current.baristaName)
                  ) {
                    applyOrderUpdate({
                      id: matched.id,
                      orderNumber: matched.orderNumber,
                      status: matched.status,
                      paymentStatus: matched.paymentStatus,
                      baristaName: matched.baristaName,
                    });
                  }
                }
              } else {
                const { data } = await supabase
                  .from('orders')
                  .select('id, order_number, status, payment_status, barista_name')
                  .or(`id.eq.${current.id},order_number.eq.${cleanNum},order_number.eq.#${cleanNum}`)
                  .limit(1)
                  .maybeSingle();

                const fetched = data as any;
                if (
                  fetched &&
                  (fetched.status !== current.status ||
                    fetched.payment_status !== current.paymentStatus ||
                    fetched.barista_name !== current.baristaName)
                ) {
                  applyOrderUpdate({
                    id: fetched.id,
                    orderNumber: fetched.order_number,
                    status: fetched.status,
                    paymentStatus: fetched.payment_status,
                    baristaName: fetched.barista_name,
                  });
                }
              }
            } catch {}
          })();
        }
        return current;
      });
    }, 2500);

    return () => {
      clearInterval(pollInterval);
      if (bc) {
        try {
          bc.close();
        } catch {}
      }
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(menuChannel);
      window.removeEventListener('senyap_kopi_sales_reset', handleReset);
      window.removeEventListener('senyap_kopi_menu_availability_changed', handleAvailabilityChange);
      window.removeEventListener('senyap_kopi_order_status_changed', handleOrderStatusChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [supabase]);

  // Cart Handlers
  const handleOpenProductDetail = (item: MenuItem) => {
    setSelectedProduct(item);
    setIsProductModalOpen(true);
  };

  const handleAddToCart = (item: CartItem) => {
    if (item.menuItem.isAvailable === false) {
      alert('Maaf, menu ini sedang habis.');
      return;
    }

    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (ci) =>
          ci.menuItem.id === item.menuItem.id &&
          ci.size === item.size &&
          ci.sugarLevel === item.sugarLevel &&
          ci.iceLevel === item.iceLevel
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        const newQty = updated[existingIdx].quantity + item.quantity;
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: newQty,
          itemTotal: updated[existingIdx].unitPrice * newQty,
        };
        return updated;
      }
      return [...prev, item];
    });

    setLastAddedName(item.menuItem.name);
  };

  const handleQuickAdd = (item: MenuItem) => {
    if (item.isAvailable === false) {
      alert('Maaf, menu ini sedang habis.');
      return;
    }

    const quickItem: CartItem = {
      cartItemId: `${item.id}-${Date.now()}`,
      menuItem: item,
      quantity: 1,
      size: 'Regular',
      sugarLevel: '50%',
      iceLevel: 'Normal',
      specialInstructions: 'Standar Seduhan Kopi Nyapa',
      unitPrice: item.price,
      itemTotal: item.price,
    };
    handleAddToCart(quickItem);
  };

  const handleUpdateQuantity = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              itemTotal: item.unitPrice * newQty,
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  // Promo Code Validation
  const handleApplyPromo = (code: string) => {
    if (code === 'NYAPA10' || code === 'SENYAP10') {
      setAppliedPromo({ code, discountPercent: 10, discountFixed: 0 });
      return true;
    } else if (code === 'NYAPA5') {
      setAppliedPromo({ code, discountPercent: 0, discountFixed: 5000 });
      return true;
    }
    return false;
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
  };

  // Payment & Checkout
  const calculateTotalAmount = () => {
    const subtotal = cartItems.reduce((acc, item) => acc + item.itemTotal, 0);
    let discount = 0;
    if (appliedPromo) {
      if (appliedPromo.discountPercent > 0) {
        discount = Math.round((subtotal * appliedPromo.discountPercent) / 100);
      } else if (appliedPromo.discountFixed > 0) {
        discount = Math.min(subtotal, appliedPromo.discountFixed);
      }
    }
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * 0.1);
    const deliveryFee = 0;
    return { subtotal, discount, tax, deliveryFee, total: taxable + tax };
  };

  const handleConfirmPayment = async (method: 'online' | 'cashier') => {
    setIsSubmittingOrder(true);
    try {
      const { subtotal, discount, tax, deliveryFee, total } = calculateTotalAmount();
      const orderNum = `#SK-${Math.floor(1000 + Math.random() * 9000)}`;
      const deliveryNote = `[DIANTAR KE MEJA ${currentTable.name} (${currentTable.floor})]`;

      const safeOrderId = generateSafeUUID();

      const newOrder: Order = {
        id: safeOrderId,
        orderNumber: orderNum,
        customerName: customerName.trim() || 'Tamu',
        table: currentTable.name,
        floor: currentTable.floor,
        items: cartItems.map((c) => ({
          ...c,
          name: c.menuItem.name,
          price: c.unitPrice,
          notes: c.specialInstructions,
        })),
        subtotal,
        discount,
        tax,
        deliveryFee: 0,
        deliveryOption: 'delivery',
        total,
        totalAmount: total,
        paymentMethod: method,
        paymentStatus: method === 'online' ? 'paid' : 'pending',
        status: 'received',
        estimatedMinutes: 5,
        notes: deliveryNote,
        createdAt: new Date().toISOString(),
        promoCode: appliedPromo?.code,
      };

      if (sessionId && currentTable.id) {
        try {
          const savedOrder = await createOrder(supabase, sessionId, currentTable.id, newOrder);
          setOrders((prev) => [savedOrder, ...prev]);
          setActiveOrder(savedOrder);
        } catch (saveErr) {
          console.warn('Fallback local order:', saveErr);
          setOrders((prev) => [newOrder, ...prev]);
          setActiveOrder(newOrder);
        }
      } else {
        setOrders((prev) => [newOrder, ...prev]);
        setActiveOrder(newOrder);
      }

      setCartItems([]);
      setAppliedPromo(null);
      setCurrentView('confirmed');
    } catch (err) {
      console.error('Gagal memproses pesanan:', err);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleRefreshActiveOrder = async () => {
    if (!activeOrder) return;
    const cleanNum = (activeOrder.orderNumber || '').replace(/^#+/, '');
    try {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .or(`id.eq.${activeOrder.id},order_number.eq.${cleanNum},order_number.eq.#${cleanNum}`)
        .limit(1)
        .maybeSingle();

      if (data) {
        const mapped = mapOrder(data as any);
        setActiveOrder(mapped);
        setOrders((prev) =>
          prev.map((ord) => {
            const ordClean = (ord.orderNumber || '').replace(/^#+/, '');
            const mappedClean = (mapped.orderNumber || '').replace(/^#+/, '');
            return ord.id === mapped.id || ordClean === mappedClean ? mapped : ord;
          })
        );
      }
    } catch (err) {
      console.warn('Manual refresh active order error:', err);
    }
  };

  const totalCartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);

  const handleSessionReset = async () => {
    // 1. Reset all customer states
    setCartItems([]);
    setAppliedPromo(null);
    setCustomerName('');
    setActiveOrder(null);
    setOrders([]);
    setIsQrScanned(false);
    setIsTableUnlocked(false);

    // 2. Clear browser persistent keys
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('senyap_kopi_customer_name');
        localStorage.removeItem('senyap_kopi_cart');
        localStorage.removeItem('senyap_kopi_last_order');
        sessionStorage.clear();
      } catch {}

      // 3. Request server to rotate / invalidate customer session cookie
      try {
        await fetch('/api/session/reset', { method: 'POST' });
      } catch {}

      // 4. Force replace location to root (prevents back-button returning to order)
      window.location.replace('/');
    }
  };

  // Jika pengunjung membuka web tanpa scan barcode QR meja, kunci akses ke gerbang scan
  if (!isTableUnlocked) {
    return <ScanRequiredScreen tables={tables} />;
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2C1E14] font-sans antialiased flex flex-col selection:bg-[#C79A4B]/30">
      {/* Top Header Navigation */}
      {currentView !== 'welcome' && (
        <Header
          currentTable={currentTable}
          cartCount={totalCartCount}
          onOpenCart={() => setCurrentView('cart')}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onLogoClick={() => setCurrentView('menu')}
          currentView={currentView}
          onNavigateView={(view) => setCurrentView(view)}
          onOpenWifi={() => setIsWifiModalOpen(true)}
          onOpenBaristaChat={() => setIsBaristaChatOpen(true)}
          hasActiveOrder={!!activeOrder && activeOrder.status !== 'completed' && activeOrder.status !== 'cancelled'}
          showBack={currentView === 'payment' || currentView === 'cart' || currentView === 'confirmed'}
          onBack={() => {
            if (currentView === 'payment') setCurrentView('cart');
            else if (currentView === 'cart') setCurrentView('menu');
            else if (currentView === 'confirmed') setCurrentView('menu');
          }}
          title={
            currentView === 'cart'
              ? 'Review Your Order'
              : currentView === 'payment'
              ? 'Pilih Pembayaran'
              : currentView === 'confirmed'
              ? 'Status Seduh'
              : undefined
          }
          subtitle={
            currentView === 'confirmed' ? (activeOrder?.orderNumber ? `${activeOrder.orderNumber}` : undefined) : undefined
          }
        />
      )}

      {/* Main View Router */}
      <div className="flex-grow">
        {currentView === 'welcome' && (
          <WelcomeScreen
            currentTable={currentTable}
            onStartOrder={() => setCurrentView('menu')}
            onShowWifiModal={() => setIsWifiModalOpen(true)}
            onOpenDrawer={() => setIsDrawerOpen(true)}
          />
        )}

        {currentView === 'menu' && (
          <MenuScreen
            menuItems={menuItemsState}
            onSelectItem={handleOpenProductDetail}
            onQuickAddToCart={handleQuickAdd}
            cartItems={cartItems}
            onViewCart={() => setCurrentView('cart')}
            lastAddedItemName={lastAddedName}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            tableName={currentTable.name}
            tableFloor={currentTable.floor}
          />
        )}

        {currentView === 'cart' && (
          <CartReviewScreen
            menuItems={menuItems}
            cartItems={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onProceedToPayment={() => setCurrentView('payment')}
            onAddUpsellItem={handleQuickAdd}
            appliedPromo={appliedPromo}
            onApplyPromo={handleApplyPromo}
            onRemovePromo={handleRemovePromo}
            onBackToMenu={() => setCurrentView('menu')}
            tableName={currentTable.name}
            customerName={customerName}
            onCustomerNameChange={handleCustomerNameChange}
            deliveryOption={deliveryOption}
            onDeliveryOptionChange={setDeliveryOption}
          />
        )}

        {currentView === 'payment' && (
          <PaymentScreen
            totalAmount={calculateTotalAmount().total}
            subtotal={calculateTotalAmount().subtotal}
            tax={calculateTotalAmount().tax}
            deliveryFee={calculateTotalAmount().deliveryFee}
            deliveryOption={deliveryOption}
            onDeliveryOptionChange={setDeliveryOption}
            currentTable={currentTable}
            customerName={customerName}
            cartItems={cartItems}
            onConfirmOrder={handleConfirmPayment}
            onBack={() => setCurrentView('cart')}
            onClose={() => setCurrentView('menu')}
            isSubmitting={isSubmittingOrder}
          />
        )}

        {currentView === 'confirmed' && (
          <OrderConfirmedScreen
            order={activeOrder}
            onOpenBaristaChat={() => setIsBaristaChatOpen(true)}
            onAddMoreItems={() => setCurrentView('menu')}
            onRefreshOrder={handleRefreshActiveOrder}
            onSessionComplete={handleSessionReset}
          />
        )}
      </div>

      {/* Product Detail Customization Bottom Sheet (Screen 1) */}
      <ProductDetailModal
        item={selectedProduct}
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onAddToCart={handleAddToCart}
        isFavorite={selectedProduct ? favorites.includes(selectedProduct.id) : false}
        onToggleFavorite={(id) => setFavorites((prev) => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id])}
      />

      {/* Table Selection Modal (Locked to scanned QR) */}

      {/* Wi-Fi Modal */}
      <WifiModal isOpen={isWifiModalOpen} onClose={() => setIsWifiModalOpen(false)} />

      {/* Barista Chat Modal */}
      <BaristaChatModal
        isOpen={isBaristaChatOpen}
        onClose={() => setIsBaristaChatOpen(false)}
        currentTable={currentTable}
        orderNumber={activeOrder?.orderNumber}
      />

      {/* Side Drawer Menu (Accessed exclusively via Hamburger Burger button) */}
      <DrawerMenu
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        currentTable={currentTable}
        onNavigate={(tab) => {
          if (tab === 'home' || tab === 'menu') {
            setCurrentView('menu');
          } else if (tab === 'brew') {
            setCurrentView('confirmed');
          } else if (tab === 'orders') {
            setCurrentView('cart');
          }
        }}
        onOpenWifiModal={() => setIsWifiModalOpen(true)}
        onOpenBaristaChat={() => setIsBaristaChatOpen(true)}
        onSessionReset={handleSessionReset}
        cartCount={totalCartCount}
        hasActiveOrder={Boolean(activeOrder)}
        activeView={currentView}
      />

      {/* Draggable Circular Floating Barista Chat Button (Touch & Drag anywhere) */}
      <DraggableBaristaChatButton
        onOpen={() => setIsBaristaChatOpen(true)}
        currentView={currentView}
      />
    </div>
  );
}