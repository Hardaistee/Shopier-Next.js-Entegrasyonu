/**
 * Shopier Payment Gateway - TypeScript Type Definitions
 * Bu dosya tüm tip tanımlamalarını içerir.
 */

// ============== Configuration Types ==============

export interface ShopierConfig {
  apiKey: string;
  apiSecret: string;
  websiteIndex: number;
  callbackUrl?: string;
  language?: 'tr' | 'en';
}

// ============== Product Types ==============

export interface ProductInfo {
  name: string;
  product_id: string | number;
  product_type: ProductType;
  quantity: number;
  variation?: string[];
  price: number;
  discount_price?: number | null;
  subtotal_price: number;
  total_price: number;
  subtotal_tax: number;
  total_tax: number;
}

export enum ProductType {
  PHYSICAL = 0,  // Fiziksel ürün (kargo gerekir)
  DIGITAL = 1,   // Dijital ürün (indirilebilir)
}

// ============== Buyer Types ==============

export interface BuyerInfo {
  id: string | number;
  name: string;
  surname: string;
  email: string;
  phone: string;
  account_age?: number; // Hesap yaşı (gün cinsinden)
}

export interface AddressInfo {
  address: string;
  city: string;
  country: string;
  postcode: string;
}

// ============== Order Types ==============

export interface OrderData {
  platform_order_id: string;
  total_order_value: number;
  currency: Currency;
  products: ProductInfo[];
  buyer: BuyerInfo;
  billing_address: AddressInfo;
  shipping_address: AddressInfo;
  discount_total?: number;
  shipping_total?: number;
}

export type Currency = 'TRY' | 'USD' | 'EUR';

export enum CurrencyCode {
  TRY = 0,
  USD = 1,
  EUR = 2,
}

// ============== Payment Response Types ==============

export interface ShopierCallbackData {
  status: 'success' | 'failed';
  platform_order_id: string;
  payment_id: string;
  installment: number;
  random_nr: string;
  signature: string;
  error_message?: string;
}

export interface PaymentFormData {
  endpoint: string;
  formData: Record<string, string | number>;
}

// ============== Hook Types ==============

export interface UseShopierCheckoutOptions {
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export interface UseShopierCheckoutReturn {
  checkout: (orderData: Partial<OrderData>) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}
