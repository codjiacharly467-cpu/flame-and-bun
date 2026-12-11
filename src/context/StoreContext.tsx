import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/initialData';
import {
  dataService,
  sanitizeAdminSession,
  sanitizeCart,
  sanitizeCustomers,
  sanitizeOrders,
  sanitizeProducts,
  sanitizeSettings,
  STORAGE_KEYS,
} from '../services/dataService';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  AdminUser,
  CartItem,
  CustomerRecord,
  FulfillmentMethod,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  Product,
  RestaurantSettings,
  ToastMessage,
} from '../types';

export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@flameandbun.demo',
  password: 'FlameAdmin2026!',
};

const MAX_ITEM_QUANTITY = 99;

interface PlaceOrderPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  method: FulfillmentMethod;
  deliveryAddress?: string;
  instructions?: string;
}

interface StoreContextValue {
  // Catalog
  products: Product[];
  createProduct: (input: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductAvailability: (id: string) => void;
  toggleProductFeatured: (id: string) => void;

  // Cart
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (productId: string, quantity?: number, notes?: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  hasUnavailableCartItems: boolean;
  getDeliveryFee: (method: FulfillmentMethod, subtotal?: number) => number;
  cartDetailedItems: Array<{ item: CartItem; product: Product }>;

  // Orders & Customers
  orders: Order[];
  customers: CustomerRecord[];
  placeDemoOrder: (payload: PlaceOrderPayload) => Order | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  getOrderById: (orderId: string) => Order | undefined;

  // Settings
  settings: RestaurantSettings;
  updateSettings: (updates: RestaurantSettings) => void;
  resetDemoData: () => void;

  // Admin Auth
  adminUser: AdminUser | null;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => void;

  // Product detail modal
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => dataService.loadProducts());
  const [cart, setCart] = useState<CartItem[]>(() => dataService.loadCart());
  const [orders, setOrders] = useState<Order[]>(() => dataService.loadOrders());
  const [customers, setCustomers] = useState<CustomerRecord[]>(() => dataService.loadCustomers());
  const [settings, setSettings] = useState<RestaurantSettings>(() => dataService.loadSettings());
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() =>
    dataService.loadAdminSession()
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist slices to localStorage
  useEffect(() => dataService.save(STORAGE_KEYS.products, products), [products]);
  useEffect(() => dataService.save(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => dataService.save(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => dataService.save(STORAGE_KEYS.customers, customers), [customers]);
  useEffect(() => dataService.save(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => dataService.save(STORAGE_KEYS.admin, adminUser), [adminUser]);

  // Load initial public data & auth session from Supabase when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;
    let active = true;

    const loadPublicData = async () => {
      const [{ data: prodRows }, { data: settingsRow }] = await Promise.all([
        client.from('products').select('*').order('created_at', { ascending: false }),
        client.from('restaurant_settings').select('*').eq('id', 1).maybeSingle(),
      ]);
      if (!active) return;
      if (prodRows && prodRows.length > 0) {
        setProducts(
          prodRows.map((r) => ({
            id: r.id,
            name: r.name,
            category: r.category,
            description: r.description,
            price: Number(r.price),
            image: r.image,
            available: Boolean(r.available),
            featured: Boolean(r.featured),
            bestseller: Boolean(r.bestseller),
            popularity: Number(r.popularity ?? 85),
            calories: r.calories ?? undefined,
            prepTime: r.prep_time ?? undefined,
            spiceLevel: r.spice_level ?? undefined,
            tags: r.tags ?? undefined,
            allergens: r.allergens ?? undefined,
          }))
        );
      }
      if (settingsRow) {
        setSettings(
          sanitizeSettings({
            name: settingsRow.name,
            logoText: settingsRow.logo_text,
            tagline: settingsRow.tagline,
            description: settingsRow.description,
            phone: settingsRow.phone,
            email: settingsRow.email,
            address: settingsRow.address,
            openingHours: settingsRow.opening_hours,
            deliveryFee: Number(settingsRow.delivery_fee),
            freeDeliveryThreshold: Number(settingsRow.free_delivery_threshold),
            socialLinks: settingsRow.social_links,
          })
        );
      }
    };

    const loadAdminData = async () => {
      const [{ data: orderRows }, { data: custRows }, { count: prodCount }] = await Promise.all([
        client.from('orders').select('*').order('created_at', { ascending: false }),
        client.from('customers').select('*').order('joined_at', { ascending: false }),
        client.from('products').select('*', { count: 'exact', head: true }),
      ]);
      if (!active) return;
      if (orderRows) {
        setOrders(
          orderRows.map((r) => ({
            id: r.id,
            createdAt: r.created_at,
            customerName: r.customer_name,
            customerEmail: r.customer_email,
            customerPhone: r.customer_phone,
            method: r.method,
            deliveryAddress: r.delivery_address ?? undefined,
            instructions: r.instructions ?? undefined,
            items: r.items,
            subtotal: Number(r.subtotal),
            deliveryFee: Number(r.delivery_fee),
            total: Number(r.total),
            status: r.status,
            isDemoOrder: Boolean(r.is_demo_order),
          }))
        );
      }
      if (custRows) {
        setCustomers(
          custRows.map((r) => ({
            id: r.id,
            name: r.name,
            email: r.email,
            phone: r.phone,
            defaultAddress: r.default_address ?? undefined,
            joinedAt: r.joined_at,
          }))
        );
      }
      // Auto-seed initial 30 products into Supabase on first admin sign-in if empty
      if (prodCount === 0) {
        await client.from('products').upsert(
          INITIAL_PRODUCTS.map((p) => ({
            id: p.id,
            name: p.name,
            category: p.category,
            description: p.description,
            price: p.price,
            image: p.image,
            available: p.available,
            featured: p.featured,
            bestseller: Boolean(p.bestseller),
            popularity: p.popularity,
            calories: p.calories ?? null,
            prep_time: p.prepTime ?? null,
            spice_level: p.spiceLevel ?? null,
            tags: p.tags ?? [],
            allergens: p.allergens ?? [],
          }))
        );
      }
    };

    const syncSession = async () => {
      const {
        data: { session },
      } = await client.auth.getSession();
      if (!active) return;
      if (session?.user?.email) {
        const { data: adminRow } = await client
          .from('admin_users')
          .select('email')
          .maybeSingle();
        if (adminRow && active) {
          setAdminUser({
            email: session.user.email,
            name: session.user.email.split('@')[0],
            role: 'Administrator',
            signedInAt: new Date().toISOString(),
          });
          loadAdminData();
        } else if (active) {
          setAdminUser(null);
        }
      } else {
        setAdminUser(null);
      }
    };

    loadPublicData();
    syncSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user?.email) {
        syncSession();
      } else {
        setAdminUser(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Cross-tab synchronization with defensive sanitization
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.newValue === null) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (e.key === STORAGE_KEYS.products) setProducts(sanitizeProducts(parsed));
        if (e.key === STORAGE_KEYS.orders) setOrders(sanitizeOrders(parsed));
        if (e.key === STORAGE_KEYS.customers) setCustomers(sanitizeCustomers(parsed));
        if (e.key === STORAGE_KEYS.settings) setSettings(sanitizeSettings(parsed));
        if (e.key === STORAGE_KEYS.cart) setCart(sanitizeCart(parsed));
        if (e.key === STORAGE_KEYS.admin) setAdminUser(sanitizeAdminSession(parsed));
      } catch {
        // Ignore malformed external storage payloads
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  // Cart derived data
  const cartDetailedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? { item, product } : null;
      })
      .filter((entry): entry is { item: CartItem; product: Product } => entry !== null);
  }, [cart, products]);

  const hasUnavailableCartItems = useMemo(
    () => cartDetailedItems.some(({ product }) => !product.available),
    [cartDetailedItems]
  );

  const cartCount = useMemo(
    () => cartDetailedItems.reduce((sum, entry) => sum + entry.item.quantity, 0),
    [cartDetailedItems]
  );

  const cartSubtotal = useMemo(
    () =>
      Number(
        cartDetailedItems
          .reduce((sum, entry) => sum + entry.product.price * entry.item.quantity, 0)
          .toFixed(2)
      ),
    [cartDetailedItems]
  );

  const getDeliveryFee = useCallback(
    (method: FulfillmentMethod, subtotal = cartSubtotal) => {
      if (method === 'pickup' || subtotal <= 0) return 0;
      if (subtotal >= settings.freeDeliveryThreshold) return 0;
      return Number(settings.deliveryFee.toFixed(2));
    },
    [cartSubtotal, settings.deliveryFee, settings.freeDeliveryThreshold]
  );

  // Cart actions
  const addToCart = useCallback(
    (productId: string, quantity = 1, notes?: string) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      if (!product.available) {
        addToast('Currently unavailable', `${product.name} is sold out right now.`, 'error');
        return;
      }
      const safeQty = Math.min(
        MAX_ITEM_QUANTITY,
        Math.max(1, Math.floor(Number.isFinite(quantity) ? quantity : 1))
      );
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === productId
              ? {
                  ...i,
                  quantity: Math.min(MAX_ITEM_QUANTITY, i.quantity + safeQty),
                  notes: notes ?? i.notes,
                }
              : i
          );
        }
        return [...prev, { productId, quantity: safeQty, notes }];
      });
      addToast('Added to bag', `${safeQty}× ${product.name}`, 'success');
    },
    [addToast, products]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      if (product) {
        addToast('Removed from bag', product.name, 'info');
      }
    },
    [addToast, products]
  );

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (!Number.isFinite(quantity)) return;
    const normalized = Math.floor(quantity);
    if (normalized <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    const clamped = Math.min(MAX_ITEM_QUANTITY, normalized);
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: clamped } : i))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Product CRUD (Admin)
  const createProduct = useCallback(
    (input: Omit<Product, 'id'>): Product => {
      const newProduct: Product = {
        ...input,
        price: Number(Math.max(0.5, input.price).toFixed(2)),
        id: `fb-${Date.now().toString(36)}`,
      };
      setProducts((prev) => [newProduct, ...prev]);
      if (isSupabaseConfigured && supabase) {
        void supabase.from('products').insert({
          id: newProduct.id,
          name: newProduct.name,
          category: newProduct.category,
          description: newProduct.description,
          price: newProduct.price,
          image: newProduct.image,
          available: newProduct.available,
          featured: newProduct.featured,
          bestseller: Boolean(newProduct.bestseller),
          popularity: newProduct.popularity,
          calories: newProduct.calories ?? null,
          prep_time: newProduct.prepTime ?? null,
          spice_level: newProduct.spiceLevel ?? null,
          tags: newProduct.tags ?? [],
          allergens: newProduct.allergens ?? [],
        });
      }
      addToast('Product created', `${newProduct.name} is now live in the menu.`, 'success');
      return newProduct;
    },
    [addToast]
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Product>) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                ...updates,
                price:
                  typeof updates.price === 'number'
                    ? Number(Math.max(0.5, updates.price).toFixed(2))
                    : p.price,
              }
            : p
        )
      );
      addToast('Product updated', 'Menu item changes synced to storefront.', 'success');
      if (isSupabaseConfigured && supabase) {
        void supabase
          .from('products')
          .update({
            ...(updates.name !== undefined ? { name: updates.name } : {}),
            ...(updates.category !== undefined ? { category: updates.category } : {}),
            ...(updates.description !== undefined ? { description: updates.description } : {}),
            ...(typeof updates.price === 'number'
              ? { price: Number(Math.max(0.5, updates.price).toFixed(2)) }
              : {}),
            ...(updates.image !== undefined ? { image: updates.image } : {}),
            ...(updates.available !== undefined ? { available: updates.available } : {}),
            ...(updates.featured !== undefined ? { featured: updates.featured } : {}),
            ...(updates.calories !== undefined ? { calories: updates.calories } : {}),
            ...(updates.prepTime !== undefined ? { prep_time: updates.prepTime } : {}),
            ...(updates.spiceLevel !== undefined ? { spice_level: updates.spiceLevel } : {}),
          })
          .eq('id', id);
      }
    },
    [addToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const target = products.find((p) => p.id === id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((c) => c.productId !== id));
      if (isSupabaseConfigured && supabase) {
        void supabase.from('products').delete().eq('id', id);
      }
      if (target) {
        addToast('Product deleted', `${target.name} removed from catalog.`, 'info');
      }
    },
    [addToast, products]
  );

  const toggleProductAvailability = useCallback(
    (id: string) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const nextAvailable = !p.available;
          if (isSupabaseConfigured && supabase) {
            void supabase.from('products').update({ available: nextAvailable }).eq('id', id);
          }
          return { ...p, available: nextAvailable };
        })
      );
      addToast('Availability updated', 'Storefront status updated.', 'info');
    },
    [addToast]
  );

  const toggleProductFeatured = useCallback((id: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextFeatured = !p.featured;
        if (isSupabaseConfigured && supabase) {
          void supabase.from('products').update({ featured: nextFeatured }).eq('id', id);
        }
        return { ...p, featured: nextFeatured };
      })
    );
  }, []);

  // Checkout & Orders
  const placeDemoOrder = useCallback(
    (payload: PlaceOrderPayload): Order | null => {
      if (cartDetailedItems.length === 0) return null;
      if (cartDetailedItems.some(({ product }) => !product.available)) {
        addToast(
          'Unavailable items in bag',
          'Please remove sold-out items before placing your order.',
          'error'
        );
        return null;
      }

      const items: OrderItemSnapshot[] = cartDetailedItems.map(({ item, product }) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
      }));

      const subtotal = Number(
        items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
      );
      const deliveryFee = getDeliveryFee(payload.method, subtotal);
      const total = Number((subtotal + deliveryFee).toFixed(2));
      const orderNum = Math.floor(1042 + Math.random() * 8900);

      const newOrder: Order = {
        id: `FB-2026-${orderNum}`,
        createdAt: new Date().toISOString(),
        customerName: payload.customerName.trim(),
        customerEmail: payload.customerEmail.trim(),
        customerPhone: payload.customerPhone.trim(),
        method: payload.method,
        deliveryAddress:
          payload.method === 'delivery' ? payload.deliveryAddress?.trim() : undefined,
        instructions: payload.instructions?.trim() || undefined,
        items,
        subtotal,
        deliveryFee,
        total,
        status: 'Pending',
        isDemoOrder: true,
      };

      setOrders((prev) => [newOrder, ...prev]);

      if (isSupabaseConfigured && supabase) {
        void supabase.from('orders').insert({
          id: newOrder.id,
          created_at: newOrder.createdAt,
          customer_name: newOrder.customerName,
          customer_email: newOrder.customerEmail,
          customer_phone: newOrder.customerPhone,
          method: newOrder.method,
          delivery_address: newOrder.deliveryAddress ?? null,
          instructions: newOrder.instructions ?? null,
          items: newOrder.items,
          subtotal: newOrder.subtotal,
          delivery_fee: newOrder.deliveryFee,
          total: newOrder.total,
          status: newOrder.status,
          is_demo_order: false,
        });
        void supabase.from('customers').insert({
          id: `cust-${Date.now().toString(36)}`,
          name: newOrder.customerName,
          email: newOrder.customerEmail,
          phone: newOrder.customerPhone,
          default_address: newOrder.deliveryAddress ?? null,
          joined_at: newOrder.createdAt,
        });
      }

      // Upsert customer record
      setCustomers((prev) => {
        const normalizedEmail = payload.customerEmail.trim().toLowerCase();
        const existing = prev.find((c) => c.email.toLowerCase() === normalizedEmail);
        if (existing) {
          return prev.map((c) =>
            c.email.toLowerCase() === normalizedEmail
              ? {
                  ...c,
                  name: payload.customerName.trim(),
                  phone: payload.customerPhone.trim(),
                  defaultAddress:
                    payload.method === 'delivery' && payload.deliveryAddress
                      ? payload.deliveryAddress.trim()
                      : c.defaultAddress,
                }
              : c
          );
        }
        return [
          {
            id: `cust-${Date.now().toString(36)}`,
            name: payload.customerName.trim(),
            email: payload.customerEmail.trim(),
            phone: payload.customerPhone.trim(),
            defaultAddress:
              payload.method === 'delivery' ? payload.deliveryAddress?.trim() : undefined,
            joinedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      });

      setCart([]);
      addToast('Demo order recorded', `Order ${newOrder.id} created in demo mode.`, 'success');
      return newOrder;
    },
    [addToast, cartDetailedItems, getDeliveryFee]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      if (isSupabaseConfigured && supabase) {
        void supabase.from('orders').update({ status }).eq('id', orderId);
      }
      addToast('Order status updated', `${orderId} → ${status}`, 'success');
    },
    [addToast]
  );

  const getOrderById = useCallback(
    (orderId: string) => orders.find((o) => o.id === orderId),
    [orders]
  );

  // Settings
  const updateSettings = useCallback(
    (updates: RestaurantSettings) => {
      const clean = sanitizeSettings(updates);
      setSettings(clean);
      if (isSupabaseConfigured && supabase) {
        void supabase.from('restaurant_settings').upsert({
          id: 1,
          name: clean.name,
          logo_text: clean.logoText,
          tagline: clean.tagline,
          description: clean.description,
          phone: clean.phone,
          email: clean.email,
          address: clean.address,
          opening_hours: clean.openingHours,
          delivery_fee: clean.deliveryFee,
          free_delivery_threshold: clean.freeDeliveryThreshold,
          social_links: clean.socialLinks,
          updated_at: new Date().toISOString(),
        });
      }
      addToast('Settings saved', 'Restaurant details updated across the site.', 'success');
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    dataService.clearAllDemoKeys();
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setCustomers(INITIAL_CUSTOMERS);
    setSettings(INITIAL_SETTINGS);
    setCart([]);
    addToast('Demo data restored', 'Original 30 menu items & sample orders restored.', 'info');
  }, [addToast]);

  // Admin Auth (Supabase when configured, fallback to Demo Mode)
  const loginAdmin = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const normalizedEmail = email.trim().toLowerCase();

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error || !data.user) {
          return {
            ok: false,
            error: error?.message || 'Invalid email or password.',
          };
        }
        const { data: adminRow } = await supabase
          .from('admin_users')
          .select('email')
          .maybeSingle();

        if (!adminRow) {
          await supabase.auth.signOut();
          return {
            ok: false,
            error: 'This account is not authorized as an administrator.',
          };
        }

        setAdminUser({
          email: data.user.email || normalizedEmail,
          name: (data.user.email || normalizedEmail).split('@')[0],
          role: 'Administrator',
          signedInAt: new Date().toISOString(),
        });
        addToast('Welcome back', 'Signed into FLAME & BUN Admin Console.', 'success');
        return { ok: true };
      }

      if (
        normalizedEmail === DEMO_ADMIN_CREDENTIALS.email &&
        password === DEMO_ADMIN_CREDENTIALS.password
      ) {
        const session: AdminUser = {
          email: DEMO_ADMIN_CREDENTIALS.email,
          name: 'Alex Mercer',
          role: 'Demo Administrator',
          signedInAt: new Date().toISOString(),
        };
        setAdminUser(session);
        addToast('Welcome back', 'Signed into Demo Admin Console.', 'success');
        return { ok: true };
      }
      return {
        ok: false,
        error: 'Invalid credentials. Use the documented demo login below.',
      };
    },
    [addToast]
  );

  const logoutAdmin = useCallback(() => {
    if (isSupabaseConfigured && supabase) {
      void supabase.auth.signOut();
    }
    setAdminUser(null);
    addToast('Signed out', 'You have exited the admin console.', 'info');
  }, [addToast]);

  const value: StoreContextValue = {
    products,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProductAvailability,
    toggleProductFeatured,
    cart,
    cartOpen,
    setCartOpen,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    cartCount,
    cartSubtotal,
    hasUnavailableCartItems,
    getDeliveryFee,
    cartDetailedItems,
    orders,
    customers,
    placeDemoOrder,
    updateOrderStatus,
    getOrderById,
    settings,
    updateSettings,
    resetDemoData,
    adminUser,
    loginAdmin,
    logoutAdmin,
    selectedProduct,
    setSelectedProduct,
    toasts,
    addToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
