import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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

export interface PlaceOrderPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  method: FulfillmentMethod;
  deliveryAddress?: string;
  instructions?: string;
}

export interface PlaceOrderResult {
  order: Order | null;
  error?: string;
}

interface StoreContextValue {
  // Backend mode
  isLiveBackend: boolean;
  adminAuthLoading: boolean;
  isSyncingAdmin: boolean;
  refreshAdminData: () => Promise<void>;

  // Catalog
  products: Product[];
  createProduct: (input: Omit<Product, 'id'>) => Promise<Product | null>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  toggleProductAvailability: (id: string) => Promise<void>;
  toggleProductFeatured: (id: string) => Promise<void>;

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
  placeOrder: (payload: PlaceOrderPayload) => Promise<PlaceOrderResult>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  getOrderById: (orderId: string) => Order | undefined;

  // Settings
  settings: RestaurantSettings;
  updateSettings: (updates: RestaurantSettings) => Promise<boolean>;
  resetDemoData: () => void;

  // Admin Auth
  adminUser: AdminUser | null;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;

  // Product detail modal
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

function generateOrderId(): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length; i += 1) {
      suffix += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return `FB-${year}-${suffix}`;
}

function mapProductRow(r: Record<string, unknown>): Product {
  return {
    id: String(r.id),
    name: String(r.name),
    category: r.category as Product['category'],
    description: String(r.description ?? ''),
    price: Number(r.price),
    image: String(r.image),
    available: Boolean(r.available),
    featured: Boolean(r.featured),
    bestseller: Boolean(r.bestseller),
    popularity: Number(r.popularity ?? 85),
    calories: typeof r.calories === 'number' ? r.calories : undefined,
    prepTime: typeof r.prep_time === 'string' ? r.prep_time : undefined,
    spiceLevel: (r.spice_level as Product['spiceLevel']) ?? undefined,
    tags: Array.isArray(r.tags) ? (r.tags as string[]) : undefined,
    allergens: Array.isArray(r.allergens) ? (r.allergens as string[]) : undefined,
  };
}

function mapOrderRow(r: Record<string, unknown>): Order {
  return {
    id: String(r.id),
    createdAt: String(r.created_at),
    customerName: String(r.customer_name),
    customerEmail: String(r.customer_email),
    customerPhone: String(r.customer_phone ?? ''),
    method: r.method === 'pickup' ? 'pickup' : 'delivery',
    deliveryAddress: typeof r.delivery_address === 'string' ? r.delivery_address : undefined,
    instructions: typeof r.instructions === 'string' ? r.instructions : undefined,
    items: Array.isArray(r.items) ? (r.items as OrderItemSnapshot[]) : [],
    subtotal: Number(r.subtotal),
    deliveryFee: Number(r.delivery_fee),
    total: Number(r.total),
    status: r.status as OrderStatus,
    isDemoOrder: Boolean(r.is_demo_order),
  };
}

function mapCustomerRow(r: Record<string, unknown>): CustomerRecord {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone ?? ''),
    defaultAddress: typeof r.default_address === 'string' ? r.default_address : undefined,
    joinedAt: String(r.joined_at),
  };
}

function mapSettingsRow(r: Record<string, unknown>): RestaurantSettings {
  return sanitizeSettings({
    name: r.name,
    logoText: r.logo_text,
    tagline: r.tagline,
    description: r.description,
    phone: r.phone,
    email: r.email,
    address: r.address,
    openingHours: r.opening_hours,
    deliveryFee: Number(r.delivery_fee),
    freeDeliveryThreshold: Number(r.free_delivery_threshold),
    socialLinks: r.social_links,
  });
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => dataService.loadProducts());
  const [cart, setCart] = useState<CartItem[]>(() => dataService.loadCart());
  const [orders, setOrders] = useState<Order[]>(() =>
    isSupabaseConfigured ? [] : dataService.loadOrders()
  );
  const [receipts, setReceipts] = useState<Order[]>(() => dataService.loadReceipts());
  const [customers, setCustomers] = useState<CustomerRecord[]>(() =>
    isSupabaseConfigured ? [] : dataService.loadCustomers()
  );
  const [settings, setSettings] = useState<RestaurantSettings>(() => dataService.loadSettings());
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() =>
    isSupabaseConfigured ? null : dataService.loadAdminSession()
  );
  const [adminAuthLoading, setAdminAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [isSyncingAdmin, setIsSyncingAdmin] = useState<boolean>(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isLoggingInRef = useRef(false);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  // Persist slices to localStorage
  useEffect(() => dataService.save(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => dataService.save(STORAGE_KEYS.receipts, receipts), [receipts]);
  useEffect(() => {
    if (!isSupabaseConfigured) dataService.save(STORAGE_KEYS.products, products);
  }, [products]);
  useEffect(() => {
    if (!isSupabaseConfigured) dataService.save(STORAGE_KEYS.orders, orders);
  }, [orders]);
  useEffect(() => {
    if (!isSupabaseConfigured) dataService.save(STORAGE_KEYS.customers, customers);
  }, [customers]);
  useEffect(() => {
    if (!isSupabaseConfigured) dataService.save(STORAGE_KEYS.settings, settings);
  }, [settings]);
  useEffect(() => {
    if (!isSupabaseConfigured) dataService.save(STORAGE_KEYS.admin, adminUser);
  }, [adminUser]);

  const loadAdminData = useCallback(
    async (silent = false) => {
      if (!isSupabaseConfigured || !supabase) return;
      setIsSyncingAdmin(true);
      try {
        const [
          { data: orderRows, error: ordersError },
          { data: custRows, error: customersError },
          { count: prodCount, error: prodCountError },
        ] = await Promise.all([
          supabase.from('orders').select('*').order('created_at', { ascending: false }),
          supabase.from('customers').select('*').order('joined_at', { ascending: false }),
          supabase.from('products').select('*', { count: 'exact', head: true }),
        ]);

        if (ordersError) {
          console.error('[Supabase] Failed to load orders:', ordersError);
          if (!silent) {
            addToast('Could not load orders', ordersError.message, 'error');
          }
        } else if (orderRows) {
          setOrders(orderRows.map((r) => mapOrderRow(r as Record<string, unknown>)));
        }

        if (customersError) {
          console.error('[Supabase] Failed to load customers:', customersError);
          if (!silent) {
            addToast('Could not load customers', customersError.message, 'error');
          }
        } else if (custRows) {
          setCustomers(custRows.map((r) => mapCustomerRow(r as Record<string, unknown>)));
        }

        // Auto-seed initial 30 products into Supabase on first admin sign-in if empty
        if (!prodCountError && prodCount === 0) {
          const { error: seedError } = await supabase.from('products').upsert(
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
          if (seedError) {
            console.error('[Supabase] Failed to seed initial products:', seedError);
          }
        }
      } finally {
        setIsSyncingAdmin(false);
      }
    },
    [addToast]
  );

  const refreshAdminData = useCallback(async () => {
    await loadAdminData(false);
  }, [loadAdminData]);

  // Load initial public data & auth session from Supabase when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;
    let active = true;

    const loadPublicData = async () => {
      const [{ data: prodRows, error: prodErr }, { data: settingsRow, error: settingsErr }] =
        await Promise.all([
          client.from('products').select('*').order('created_at', { ascending: false }),
          client.from('restaurant_settings').select('*').eq('id', 1).maybeSingle(),
        ]);
      if (!active) return;
      if (prodErr) {
        console.error('[Supabase] Failed to load products:', prodErr);
      } else if (prodRows && prodRows.length > 0) {
        setProducts(prodRows.map((r) => mapProductRow(r as Record<string, unknown>)));
      }
      if (settingsErr) {
        console.error('[Supabase] Failed to load settings:', settingsErr);
      } else if (settingsRow) {
        setSettings(mapSettingsRow(settingsRow as Record<string, unknown>));
      }
    };

    const verifyAdminSession = async (email: string) => {
      const { data: adminRow, error } = await client
        .from('admin_users')
        .select('email')
        .maybeSingle();
      if (!active) return;
      if (error) {
        console.error('[Supabase] Failed to verify admin user:', error);
        setAdminUser(null);
        return;
      }
      if (adminRow && adminRow.email.toLowerCase() === email.toLowerCase()) {
        setAdminUser({
          email,
          name: email.split('@')[0],
          role: 'Administrator',
          signedInAt: new Date().toISOString(),
        });
        await loadAdminData(false);
      } else {
        await client.auth.signOut();
        setAdminUser(null);
      }
    };

    const init = async () => {
      try {
        await loadPublicData();
        const {
          data: { session },
        } = await client.auth.getSession();
        if (!active) return;
        if (session?.user?.email) {
          await verifyAdminSession(session.user.email);
        } else {
          setAdminUser(null);
        }
      } finally {
        if (active) setAdminAuthLoading(false);
      }
    };

    void init();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'INITIAL_SESSION') return;
      if (event === 'SIGNED_OUT' || !session?.user?.email) {
        setAdminUser(null);
        setOrders([]);
        setCustomers([]);
        return;
      }
      // Avoid duplicate admin_users query when loginAdmin() is already verifying
      if (event === 'SIGNED_IN' && isLoggingInRef.current) return;
      void verifyAdminSession(session.user.email);
    });

    // Public Realtime subscription for catalog & restaurant settings updates
    const publicChannel = client
      .channel('public-storefront-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        (payload) => {
          if (!active) return;
          if (payload.eventType === 'INSERT' && payload.new) {
            const incoming = mapProductRow(payload.new as Record<string, unknown>);
            setProducts((prev) =>
              prev.some((p) => p.id === incoming.id) ? prev : [incoming, ...prev]
            );
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            const updated = mapProductRow(payload.new as Record<string, unknown>);
            setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
          } else if (payload.eventType === 'DELETE' && payload.old) {
            const deletedId = String((payload.old as Record<string, unknown>).id);
            setProducts((prev) => prev.filter((p) => p.id !== deletedId));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'restaurant_settings' },
        (payload) => {
          if (!active) return;
          if ((payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') && payload.new) {
            setSettings(mapSettingsRow(payload.new as Record<string, unknown>));
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      subscription.unsubscribe();
      void client.removeChannel(publicChannel);
    };
  }, [loadAdminData]);

  // Live Supabase Realtime subscription for Admin Orders & Customers
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !adminUser) return;
    const client = supabase;
    let active = true;

    const adminChannel = client
      .channel('admin-live-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (!active) return;
          if (payload.eventType === 'INSERT' && payload.new) {
            const incoming = mapOrderRow(payload.new as Record<string, unknown>);
            setOrders((prev) => {
              if (prev.some((o) => o.id === incoming.id)) return prev;
              addToast(
                'New order received!',
                `${incoming.id} — ${incoming.customerName}`,
                'success'
              );
              return [incoming, ...prev];
            });
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            const updated = mapOrderRow(payload.new as Record<string, unknown>);
            setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
          } else if (payload.eventType === 'DELETE' && payload.old) {
            const deletedId = String((payload.old as Record<string, unknown>).id);
            setOrders((prev) => prev.filter((o) => o.id !== deletedId));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'customers' },
        (payload) => {
          if (!active) return;
          if (payload.eventType === 'INSERT' && payload.new) {
            const incoming = mapCustomerRow(payload.new as Record<string, unknown>);
            setCustomers((prev) =>
              prev.some((c) => c.id === incoming.id || c.email.toLowerCase() === incoming.email.toLowerCase())
                ? prev
                : [incoming, ...prev]
            );
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            const updated = mapCustomerRow(payload.new as Record<string, unknown>);
            setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
          } else if (payload.eventType === 'DELETE' && payload.old) {
            const deletedId = String((payload.old as Record<string, unknown>).id);
            setCustomers((prev) => prev.filter((c) => c.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      void client.removeChannel(adminChannel);
    };
  }, [adminUser, addToast]);

  // Cross-tab synchronization for localStorage
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.newValue === null) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (e.key === STORAGE_KEYS.cart) setCart(sanitizeCart(parsed));
        if (e.key === STORAGE_KEYS.receipts && Array.isArray(parsed)) {
          setReceipts(sanitizeOrders(parsed));
        }
        if (!isSupabaseConfigured) {
          if (e.key === STORAGE_KEYS.products) setProducts(sanitizeProducts(parsed));
          if (e.key === STORAGE_KEYS.orders) setOrders(sanitizeOrders(parsed));
          if (e.key === STORAGE_KEYS.customers) setCustomers(sanitizeCustomers(parsed));
          if (e.key === STORAGE_KEYS.settings) setSettings(sanitizeSettings(parsed));
          if (e.key === STORAGE_KEYS.admin) setAdminUser(sanitizeAdminSession(parsed));
        }
      } catch {
        // Ignore malformed external storage payloads
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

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
    async (input: Omit<Product, 'id'>): Promise<Product | null> => {
      const newProduct: Product = {
        ...input,
        price: Number(Math.max(0.5, input.price).toFixed(2)),
        id: `fb-${Date.now().toString(36)}`,
      };

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('products').insert({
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
        if (error) {
          console.error('[Supabase] Failed to create product:', error);
          addToast('Failed to create product', error.message, 'error');
          return null;
        }
      }

      setProducts((prev) =>
        prev.some((p) => p.id === newProduct.id) ? prev : [newProduct, ...prev]
      );
      addToast('Product created', `${newProduct.name} is now live in the menu.`, 'success');
      return newProduct;
    },
    [addToast]
  );

  const updateProduct = useCallback(
    async (id: string, updates: Partial<Product>): Promise<boolean> => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase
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

        if (error) {
          console.error('[Supabase] Failed to update product:', error);
          addToast('Failed to update product', error.message, 'error');
          return false;
        }
      }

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
      return true;
    },
    [addToast]
  );

  const deleteProduct = useCallback(
    async (id: string): Promise<boolean> => {
      const target = products.find((p) => p.id === id);

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) {
          console.error('[Supabase] Failed to delete product:', error);
          addToast('Failed to delete product', error.message, 'error');
          return false;
        }
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((c) => c.productId !== id));
      if (target) {
        addToast('Product deleted', `${target.name} removed from catalog.`, 'info');
      }
      return true;
    },
    [addToast, products]
  );

  const toggleProductAvailability = useCallback(
    async (id: string): Promise<void> => {
      const target = products.find((p) => p.id === id);
      if (!target) return;
      const nextAvailable = !target.available;

      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, available: nextAvailable } : p))
      );

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase
          .from('products')
          .update({ available: nextAvailable })
          .eq('id', id);
        if (error) {
          console.error('[Supabase] Failed to toggle availability:', error);
          setProducts((prev) =>
            prev.map((p) => (p.id === id ? { ...p, available: target.available } : p))
          );
          addToast('Update failed', error.message, 'error');
          return;
        }
      }

      addToast('Availability updated', 'Storefront status updated.', 'info');
    },
    [addToast, products]
  );

  const toggleProductFeatured = useCallback(
    async (id: string): Promise<void> => {
      const target = products.find((p) => p.id === id);
      if (!target) return;
      const nextFeatured = !target.featured;

      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, featured: nextFeatured } : p))
      );

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase
          .from('products')
          .update({ featured: nextFeatured })
          .eq('id', id);
        if (error) {
          console.error('[Supabase] Failed to toggle featured:', error);
          setProducts((prev) =>
            prev.map((p) => (p.id === id ? { ...p, featured: target.featured } : p))
          );
          addToast('Update failed', error.message, 'error');
        }
      }
    },
    [addToast, products]
  );

  // Checkout & Orders (async with real error verification)
  const placeOrder = useCallback(
    async (payload: PlaceOrderPayload): Promise<PlaceOrderResult> => {
      if (cartDetailedItems.length === 0) {
        return { order: null, error: 'Your bag is empty.' };
      }
      if (cartDetailedItems.some(({ product }) => !product.available)) {
        addToast(
          'Unavailable items in bag',
          'Please remove sold-out items before placing your order.',
          'error'
        );
        return { order: null, error: 'One or more items in your bag are sold out.' };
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
      const cleanEmail = payload.customerEmail.trim().toLowerCase();

      const newOrder: Order = {
        id: generateOrderId(),
        createdAt: new Date().toISOString(),
        customerName: payload.customerName.trim(),
        customerEmail: cleanEmail,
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
        isDemoOrder: !isSupabaseConfigured,
      };

      if (isSupabaseConfigured && supabase) {
        const { error: orderError } = await supabase.from('orders').insert({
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

        if (orderError) {
          console.error('[Supabase] Order insert failed:', orderError);
          addToast(
            'Order could not be sent',
            'Unable to reach the kitchen server. Please try again.',
            'error'
          );
          return {
            order: null,
            error: `Order could not be saved (${orderError.message}). Please try again.`,
          };
        }

        // Create customer profile if it does not already exist (ignore 23505 duplicate email)
        const { error: customerError } = await supabase.from('customers').insert({
          id: `cust-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          name: newOrder.customerName,
          email: newOrder.customerEmail,
          phone: newOrder.customerPhone,
          default_address: newOrder.deliveryAddress ?? null,
          joined_at: newOrder.createdAt,
        });

        if (customerError && customerError.code !== '23505') {
          console.warn('[Supabase] Customer profile insert warning:', customerError);
        }

        // Keep customer receipt locally so confirmation page works on reload
        setReceipts((prev) => [newOrder, ...prev.filter((r) => r.id !== newOrder.id)].slice(0, 20));

        // If admin is also signed in on this browser, keep state in sync immediately
        if (adminUser) {
          setOrders((prev) =>
            prev.some((o) => o.id === newOrder.id) ? prev : [newOrder, ...prev]
          );
        }

        setCart([]);
        addToast('Order confirmed', `Order ${newOrder.id} has been sent to the kitchen.`, 'success');
        return { order: newOrder };
      }

      // Local Demo Mode fallback when Supabase is not configured
      setOrders((prev) => [newOrder, ...prev]);
      setReceipts((prev) => [newOrder, ...prev.filter((r) => r.id !== newOrder.id)].slice(0, 20));

      setCustomers((prev) => {
        const existing = prev.find((c) => c.email.toLowerCase() === cleanEmail);
        if (existing) {
          return prev.map((c) =>
            c.email.toLowerCase() === cleanEmail
              ? {
                  ...c,
                  name: newOrder.customerName,
                  phone: newOrder.customerPhone,
                  defaultAddress:
                    newOrder.method === 'delivery' && newOrder.deliveryAddress
                      ? newOrder.deliveryAddress
                      : c.defaultAddress,
                }
              : c
          );
        }
        return [
          {
            id: `cust-${Date.now().toString(36)}`,
            name: newOrder.customerName,
            email: newOrder.customerEmail,
            phone: newOrder.customerPhone,
            defaultAddress: newOrder.deliveryAddress,
            joinedAt: newOrder.createdAt,
          },
          ...prev,
        ];
      });

      setCart([]);
      addToast('Demo order recorded', `Order ${newOrder.id} created in demo mode.`, 'success');
      return { order: newOrder };
    },
    [addToast, adminUser, cartDetailedItems, getDeliveryFee]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus): Promise<void> => {
      const previous = orders.find((o) => o.id === orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      setReceipts((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
        if (error) {
          console.error('[Supabase] Failed to update order status:', error);
          if (previous) {
            setOrders((prev) =>
              prev.map((o) => (o.id === orderId ? { ...o, status: previous.status } : o))
            );
            setReceipts((prev) =>
              prev.map((o) => (o.id === orderId ? { ...o, status: previous.status } : o))
            );
          }
          addToast('Status update failed', error.message, 'error');
          return;
        }
      }

      addToast('Order status updated', `${orderId} → ${status}`, 'success');
    },
    [addToast, orders]
  );

  const getOrderById = useCallback(
    (orderId: string) =>
      orders.find((o) => o.id === orderId) || receipts.find((o) => o.id === orderId),
    [orders, receipts]
  );

  // Settings
  const updateSettings = useCallback(
    async (updates: RestaurantSettings): Promise<boolean> => {
      const clean = sanitizeSettings(updates);

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('restaurant_settings').upsert({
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
        if (error) {
          console.error('[Supabase] Failed to update settings:', error);
          addToast('Failed to save settings', error.message, 'error');
          return false;
        }
      }

      setSettings(clean);
      addToast('Settings saved', 'Restaurant details updated across the site.', 'success');
      return true;
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    if (isSupabaseConfigured) return;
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
        isLoggingInRef.current = true;
        try {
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
          const { data: adminRow, error: adminErr } = await supabase
            .from('admin_users')
            .select('email')
            .maybeSingle();

          if (adminErr || !adminRow) {
            await supabase.auth.signOut();
            return {
              ok: false,
              error: adminErr
                ? `Authorization check failed: ${adminErr.message}`
                : 'This account is not authorized as an administrator.',
            };
          }

          setAdminUser({
            email: data.user.email || normalizedEmail,
            name: (data.user.email || normalizedEmail).split('@')[0],
            role: 'Administrator',
            signedInAt: new Date().toISOString(),
          });
          await loadAdminData(false);
          addToast('Welcome back', 'Signed into FLAME & BUN Admin Console.', 'success');
          return { ok: true };
        } finally {
          isLoggingInRef.current = false;
        }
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
    [addToast, loadAdminData]
  );

  const logoutAdmin = useCallback(async () => {
    setAdminUser(null);
    if (isSupabaseConfigured && supabase) {
      setOrders([]);
      setCustomers([]);
      await supabase.auth.signOut();
    }
    addToast('Signed out', 'You have exited the admin console.', 'info');
  }, [addToast]);

  const value: StoreContextValue = {
    isLiveBackend: isSupabaseConfigured,
    adminAuthLoading,
    isSyncingAdmin,
    refreshAdminData,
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
    placeOrder,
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
