export type CategoryId =
  | 'Signature Burgers'
  | 'Chicken Burgers'
  | 'Crispy & Sides'
  | 'Loaded Fries'
  | 'Wraps'
  | 'Drinks & Desserts';

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  price: number;
  image: string;
  available: boolean;
  featured: boolean;
  bestseller?: boolean;
  popularity: number; // higher = more popular (demo metric)
  calories?: number;
  prepTime?: string;
  spiceLevel?: 'Mild' | 'Medium' | 'Hot' | 'Fiery';
  tags?: string[];
  allergens?: string[];
}

export interface CartItem {
  productId: string;
  quantity: number;
  notes?: string;
}

export type FulfillmentMethod = 'delivery' | 'pickup';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for pickup'
  | 'Out for delivery'
  | 'Completed'
  | 'Cancelled';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  method: FulfillmentMethod;
  deliveryAddress?: string;
  instructions?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  isDemoOrder: boolean;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  defaultAddress?: string;
  joinedAt: string;
}

export interface RestaurantLocation {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  hours: string;
  weekendHours: string;
  features: string[];
  isFlagship?: boolean;
  demoLabel: string;
}

export interface RestaurantSettings {
  name: string;
  tagline: string;
  logoText: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  openingHours: {
    weekdays: string;
    weekends: string;
  };
  deliveryFee: number;
  freeDeliveryThreshold: number;
  socialLinks: {
    instagram: string;
    tiktok: string;
    facebook: string;
  };
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info';
}

export interface AdminUser {
  email: string;
  name: string;
  role: 'Administrator' | 'Demo Administrator';
  signedInAt: string;
}
