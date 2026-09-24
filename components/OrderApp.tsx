'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { createOrder, getMenuItems, getUnavailableItemIds, mapOrder } from '@/lib/queries';
import { MenuItem, CartItem, Order, TableInfo } from '@/lib/types';
import { Header } from './Header';
import { WelcomeScreen } from './WelcomeScreen';
import { MenuScreen } from './MenuScreen';
import { ProductDetailModal } from './ProductDetailModal';
import { CartReviewScreen } from './CartReviewScreen';
import { PaymentScreen } from './PaymentScreen';
import { OrderConfirmedScreen } from './OrderConfirmedScreen';
import { BaristaChatModal } from './BaristaChatModal';
import { TableSelectModal } from './TableSelectModal';
import { WifiModal } from './WifiModal';
import { DrawerMenu } from './DrawerMenu';
import { ProfileScreen } from './ProfileScreen';

type AppView = 'welcome' | 'menu' | 'cart' | 'payment' | 'confirmed' | 'profile';

interface OrderAppProps {
  sessionId: string;
  menuItems: MenuItem[];
  tables: TableInfo[];
  initialOrders: Order[];
  initialTableId: string;
}

export function OrderApp({
  sessionId,
  menuItems,
  tables,
  initialOrders,
  initialTableId,
}: OrderAppProps) {
  const supabase = useMemo(() => createClient(), []);

  // Navigation & Screen state
  const [currentView, setCurrentView] = useState<AppView>('menu');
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

  const [lastAddedName, setLastAddedName] = useState<string>('');

  // Promo Code State
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountPercent: number;
    discountFixed: number;
  } | null>(null);

  // Orders State (clean initial state: only real orders from DB session, or null if first time)
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [activeOrder, setActiveOrder] = useState<Order | null>(initialOrders[0] ?? null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Modals State
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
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

    // Periodic active order polling fallback (checks Supabase every 2.5s if order is active)
    const pollInterval = setInterval(() => {
      setActiveOrder((current) => {
        if (
          current &&
          current.status !== 'completed' &&
          current.status !== 'cancelled'
        ) {
          const cleanNum = (current.orderNumber || '').replace(/^#+/, '');
          (async () => {
            try {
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
    return { subtotal, discount, tax, total: taxable + tax };
  };

  const handleConfirmPayment = async (method: 'online' | 'cashier') => {
    const { subtotal, discount, tax, total } = calculateTotalAmount();
    const orderNum = `#SK-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: crypto.randomUUID(),
      orderNumber: orderNum,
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
      total,
      totalAmount: total,
      paymentMethod: method,
      paymentStatus: method === 'online' ? 'paid' : 'pending',
      status: 'received',
      estimatedMinutes: 5,
      createdAt: new Date().toISOString(),
      promoCode: appliedPromo?.code,
    };

    setIsSubmittingOrder(true);
    try {
      if (sessionId && currentTable.id) {
        try {
          const savedOrder = await createOrder(supabase, sessionId, currentTable.id, newOrder);
          setOrders((prev) => [savedOrder, ...prev]);
          setActiveOrder(savedOrder);
        } catch {
          // Fallback to local state if offline/unmigrated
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
      console.error('Gagal menyimpan pesanan:', err);
      setOrders((prev) => [newOrder, ...prev]);
      setActiveOrder(newOrder);
      setCurrentView('confirmed');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleReorder = (pastOrder: Order) => {
    setCartItems(pastOrder.items);
    setCurrentView('cart');
  };

  const handleSelectTable = (table: TableInfo) => {
    setCurrentTable(table);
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



  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2C1E14] font-sans antialiased flex flex-col selection:bg-[#C79A4B]/30">
      {/* Top Header Navigation */}
      {currentView !== 'welcome' && (
        <Header
          currentTable={currentTable}
          cartCount={totalCartCount}
          onOpenCart={() => setCurrentView('cart')}
          onOpenTableSelect={() => setIsTableModalOpen(true)}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onLogoClick={() => setCurrentView('menu')}
          currentView={currentView}
          onNavigateView={(view) => setCurrentView(view)}
          onOpenWifi={() => setIsWifiModalOpen(true)}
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
              : currentView === 'profile'
              ? 'Riwayat Pesanan'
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
            onOpenTableSelect={() => setIsTableModalOpen(true)}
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
            onOpenTableSelect={() => setIsTableModalOpen(true)}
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
          />
        )}

        {currentView === 'payment' && (
          <PaymentScreen
            totalAmount={calculateTotalAmount().total}
            currentTable={currentTable}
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
          />
        )}

        {currentView === 'profile' && (
          <ProfileScreen
            orders={orders}
            currentTable={currentTable}
            onSelectTableClick={() => setIsTableModalOpen(true)}
            onOpenBaristaChat={() => setIsBaristaChatOpen(true)}
            onOpenWifiModal={() => setIsWifiModalOpen(true)}
            onReorder={handleReorder}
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

      {/* Table Selection Modal */}
      <TableSelectModal
        tables={tables}
        isOpen={isTableModalOpen}
        onClose={() => setIsTableModalOpen(false)}
        currentTable={currentTable}
        onSelectTable={handleSelectTable}
      />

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
          } else if (tab === 'profile') {
            setCurrentView('profile');
          }
        }}
        onOpenTableSelect={() => setIsTableModalOpen(true)}
        onOpenWifiModal={() => setIsWifiModalOpen(true)}
        onOpenBaristaChat={() => setIsBaristaChatOpen(true)}
        cartCount={totalCartCount}
        hasActiveOrder={Boolean(activeOrder)}
        activeView={currentView}
      />
    </div>
  );
}