import {
  CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/initialData';
import {
  AdminUser,
  CartItem,
  CategoryId,
  CustomerRecord,
  Order,
  OrderStatus,
  Product,
  RestaurantSettings,
} from '../types';

export const STORAGE_KEYS = {
  products: 'fb_products_v1',
  cart: 'fb_cart_v1',
  orders: 'fb_orders_v1',
  receipts: 'fb_customer_receipts_v1',
  customers: 'fb_customers_v1',
  settings: 'fb_settings_v1',
  admin: 'fb_admin_session_v1',
} as const;

const VALID_CATEGORIES = new Set<string>(CATEGORIES);
const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready for pickup',
  'Out for delivery',
  'Completed',
  'Cancelled',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeParseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function sanitizeProducts(raw: unknown): Product[] {
  if (!Array.isArray(raw) || raw.length === 0) return INITIAL_PRODUCTS;

  const valid: Product[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = typeof item.id === 'string' && item.id.trim() ? item.id : null;
    const name = typeof item.name === 'string' && item.name.trim() ? item.name : null;
    const category =
      typeof item.category === 'string' && VALID_CATEGORIES.has(item.category)
        ? (item.category as CategoryId)
        : null;
    const price =
      typeof item.price === 'number' && Number.isFinite(item.price) && item.price > 0
        ? Number(item.price.toFixed(2))
        : null;
    const image = typeof item.image === 'string' && item.image.trim() ? item.image : null;
    const description =
      typeof item.description === 'string' ? item.description : '';

    if (!id || !name || !category || price === null || !image) continue;

    valid.push({
      id,
      name,
      category,
      description,
      price,
      image,
      available: typeof item.available === 'boolean' ? item.available : true,
      featured: typeof item.featured === 'boolean' ? item.featured : false,
      bestseller: typeof item.bestseller === 'boolean' ? item.bestseller : false,
      popularity:
        typeof item.popularity === 'number' && Number.isFinite(item.popularity)
          ? item.popularity
          : 80,
      calories:
        typeof item.calories === 'number' && Number.isFinite(item.calories)
          ? item.calories
          : undefined,
      prepTime: typeof item.prepTime === 'string' ? item.prepTime : undefined,
      spiceLevel:
        item.spiceLevel === 'Mild' ||
        item.spiceLevel === 'Medium' ||
        item.spiceLevel === 'Hot' ||
        item.spiceLevel === 'Fiery'
          ? item.spiceLevel
          : 'Mild',
      tags: Array.isArray(item.tags)
        ? item.tags.filter((t): t is string => typeof t === 'string')
        : undefined,
      allergens: Array.isArray(item.allergens)
        ? item.allergens.filter((a): a is string => typeof a === 'string')
        : undefined,
    });
  }

  return valid.length > 0 ? valid : INITIAL_PRODUCTS;
}

export function sanitizeCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const valid: CartItem[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    if (typeof item.productId !== 'string' || !item.productId.trim()) continue;
    const qty =
      typeof item.quantity === 'number' && Number.isFinite(item.quantity)
        ? Math.min(99, Math.max(1, Math.floor(item.quantity)))
        : 0;
    if (qty <= 0) continue;
    valid.push({
      productId: item.productId,
      quantity: qty,
      notes: typeof item.notes === 'string' && item.notes.trim() ? item.notes.trim() : undefined,
    });
  }
  return valid;
}

export function sanitizeOrders(raw: unknown): Order[] {
  if (!Array.isArray(raw)) return INITIAL_ORDERS;
  const valid: Order[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    if (
      typeof item.id !== 'string' ||
      typeof item.customerName !== 'string' ||
      typeof item.customerEmail !== 'string' ||
      !Array.isArray(item.items)
    ) {
      continue;
    }

    const items = item.items
      .filter((entry): entry is Record<string, unknown> => isRecord(entry))
      .map((entry) => ({
        productId: typeof entry.productId === 'string' ? entry.productId : 'unknown',
        name: typeof entry.name === 'string' ? entry.name : 'Menu Item',
        price:
          typeof entry.price === 'number' && Number.isFinite(entry.price) ? entry.price : 0,
        quantity:
          typeof entry.quantity === 'number' && Number.isFinite(entry.quantity)
            ? Math.max(1, Math.floor(entry.quantity))
            : 1,
        image: typeof entry.image === 'string' ? entry.image : '',
      }));

    const status: OrderStatus =
      typeof item.status === 'string' && VALID_ORDER_STATUSES.has(item.status as OrderStatus)
        ? (item.status as OrderStatus)
        : 'Pending';

    const subtotal =
      typeof item.subtotal === 'number' && Number.isFinite(item.subtotal)
        ? Number(item.subtotal.toFixed(2))
        : Number(items.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2));
    const deliveryFee =
      typeof item.deliveryFee === 'number' && Number.isFinite(item.deliveryFee)
        ? Number(item.deliveryFee.toFixed(2))
        : 0;
    const total =
      typeof item.total === 'number' && Number.isFinite(item.total)
        ? Number(item.total.toFixed(2))
        : Number((subtotal + deliveryFee).toFixed(2));

    valid.push({
      id: item.id,
      createdAt:
        typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      customerName: item.customerName,
      customerEmail: item.customerEmail,
      customerPhone: typeof item.customerPhone === 'string' ? item.customerPhone : '',
      method: item.method === 'pickup' ? 'pickup' : 'delivery',
      deliveryAddress:
        typeof item.deliveryAddress === 'string' ? item.deliveryAddress : undefined,
      instructions: typeof item.instructions === 'string' ? item.instructions : undefined,
      items,
      subtotal,
      deliveryFee,
      total,
      status,
      isDemoOrder: typeof item.isDemoOrder === 'boolean' ? item.isDemoOrder : false,
    });
  }
  return valid;
}

export function sanitizeCustomers(raw: unknown): CustomerRecord[] {
  if (!Array.isArray(raw)) return INITIAL_CUSTOMERS;
  const valid: CustomerRecord[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    if (
      typeof item.id !== 'string' ||
      typeof item.name !== 'string' ||
      typeof item.email !== 'string'
    ) {
      continue;
    }
    valid.push({
      id: item.id,
      name: item.name,
      email: item.email,
      phone: typeof item.phone === 'string' ? item.phone : '',
      defaultAddress:
        typeof item.defaultAddress === 'string' ? item.defaultAddress : undefined,
      joinedAt: typeof item.joinedAt === 'string' ? item.joinedAt : new Date().toISOString(),
    });
  }
  return valid;
}

export function sanitizeSettings(raw: unknown): RestaurantSettings {
  if (!isRecord(raw)) return INITIAL_SETTINGS;

  const hours = isRecord(raw.openingHours) ? raw.openingHours : {};
  const social = isRecord(raw.socialLinks) ? raw.socialLinks : {};

  return {
    name:
      typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim()
        : INITIAL_SETTINGS.name,
    tagline:
      typeof raw.tagline === 'string' && raw.tagline.trim()
        ? raw.tagline.trim()
        : INITIAL_SETTINGS.tagline,
    logoText:
      typeof raw.logoText === 'string' && raw.logoText.trim()
        ? raw.logoText.trim()
        : INITIAL_SETTINGS.logoText,
    description:
      typeof raw.description === 'string'
        ? raw.description
        : INITIAL_SETTINGS.description,
    email:
      typeof raw.email === 'string' && raw.email.trim()
        ? raw.email.trim()
        : INITIAL_SETTINGS.email,
    phone:
      typeof raw.phone === 'string' && raw.phone.trim()
        ? raw.phone.trim()
        : INITIAL_SETTINGS.phone,
    address:
      typeof raw.address === 'string' && raw.address.trim()
        ? raw.address.trim()
        : INITIAL_SETTINGS.address,
    openingHours: {
      weekdays:
        typeof hours.weekdays === 'string' && hours.weekdays.trim()
          ? hours.weekdays.trim()
          : INITIAL_SETTINGS.openingHours.weekdays,
      weekends:
        typeof hours.weekends === 'string' && hours.weekends.trim()
          ? hours.weekends.trim()
          : INITIAL_SETTINGS.openingHours.weekends,
    },
    deliveryFee:
      typeof raw.deliveryFee === 'number' &&
      Number.isFinite(raw.deliveryFee) &&
      raw.deliveryFee >= 0
        ? Number(raw.deliveryFee.toFixed(2))
        : INITIAL_SETTINGS.deliveryFee,
    freeDeliveryThreshold:
      typeof raw.freeDeliveryThreshold === 'number' &&
      Number.isFinite(raw.freeDeliveryThreshold) &&
      raw.freeDeliveryThreshold >= 0
        ? Number(raw.freeDeliveryThreshold.toFixed(2))
        : INITIAL_SETTINGS.freeDeliveryThreshold,
    socialLinks: {
      instagram:
        typeof social.instagram === 'string'
          ? social.instagram
          : INITIAL_SETTINGS.socialLinks.instagram,
      tiktok:
        typeof social.tiktok === 'string'
          ? social.tiktok
          : INITIAL_SETTINGS.socialLinks.tiktok,
      facebook:
        typeof social.facebook === 'string'
          ? social.facebook
          : INITIAL_SETTINGS.socialLinks.facebook,
    },
  };
}

export function sanitizeAdminSession(raw: unknown): AdminUser | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.email !== 'string' || typeof raw.name !== 'string') return null;
  return {
    email: raw.email,
    name: raw.name,
    role: 'Demo Administrator',
    signedInAt: typeof raw.signedInAt === 'string' ? raw.signedInAt : new Date().toISOString(),
  };
}

/**
 * Integration-ready persistence adapter.
 * Currently operates in transparent localStorage Demo Mode when no external backend
 * (e.g. Supabase via VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY) is configured.
 */
export const dataService = {
  isBackendConfigured(): boolean {
    return Boolean(
      import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
    );
  },

  loadProducts(): Product[] {
    try {
      const parsed = safeParseJson(window.localStorage.getItem(STORAGE_KEYS.products));
      return sanitizeProducts(parsed);
    } catch {
      return INITIAL_PRODUCTS;
    }
  },

  loadCart(): CartItem[] {
    try {
      const parsed = safeParseJson(window.localStorage.getItem(STORAGE_KEYS.cart));
      return sanitizeCart(parsed);
    } catch {
      return [];
    }
  },

  loadOrders(): Order[] {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.orders);
      if (raw === null) return INITIAL_ORDERS;
      const parsed = safeParseJson(raw);
      return sanitizeOrders(parsed);
    } catch {
      return INITIAL_ORDERS;
    }
  },

  loadReceipts(): Order[] {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.receipts);
      if (raw === null) return [];
      const parsed = safeParseJson(raw);
      if (!Array.isArray(parsed)) return [];
      return sanitizeOrders(parsed);
    } catch {
      return [];
    }
  },

  loadCustomers(): CustomerRecord[] {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.customers);
      if (raw === null) return INITIAL_CUSTOMERS;
      const parsed = safeParseJson(raw);
      return sanitizeCustomers(parsed);
    } catch {
      return INITIAL_CUSTOMERS;
    }
  },

  loadSettings(): RestaurantSettings {
    try {
      const parsed = safeParseJson(window.localStorage.getItem(STORAGE_KEYS.settings));
      return sanitizeSettings(parsed);
    } catch {
      return INITIAL_SETTINGS;
    }
  },

  loadAdminSession(): AdminUser | null {
    try {
      const parsed = safeParseJson(window.localStorage.getItem(STORAGE_KEYS.admin));
      return sanitizeAdminSession(parsed);
    } catch {
      return null;
    }
  },

  save<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Gracefully ignore storage quota errors in demo mode
    }
  },

  clearAllDemoKeys(): void {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        if (key !== STORAGE_KEYS.admin) {
          window.localStorage.removeItem(key);
        }
      });
    } catch {
      // Ignore storage access errors
    }
  },
};
