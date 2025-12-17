import crypto from 'crypto';

interface ShopierConfig {
  apiKey: string;
  apiSecret: string;
  websiteIndex: number;
}

interface ProductInfo {
  name: string;
  product_id: string; // Shopier expects string or maybe number, but PHP uses whatever came from WC
  product_type: number; // 0: real, 1: digital
  quantity: number;
  variation?: string[];
  price: number;
  discount_price?: number;
  subtotal_price: number;
  total_price: number;
  subtotal_tax: number;
  total_tax: number;
}

interface BuyerInfo {
  id: string;
  name: string;
  surname: string;
  email: string;
  phone: string;
  account_age: number; // in days
}

interface BillingAddress {
  address: string;
  city: string;
  country: string;
  postcode: string;
}

export interface OrderData {
  platform_order_id: string;
  total_order_value: number;
  currency: 'TRY' | 'USD' | 'EUR';
  products: ProductInfo[];
  buyer: BuyerInfo;
  billing_address: BillingAddress;
  shipping_address: BillingAddress;
}

export class Shopier {
  private config: ShopierConfig;

  constructor(config: ShopierConfig) {
    this.config = config;
  }

  private getCurrencyCode(currency: string): number {
    switch (currency) {
      case 'TRY': return 0;
      case 'USD': return 1;
      case 'EUR': return 2;
      default: return 0;
    }
  }

  public generatePaymentForm(order: OrderData) {
    const random_nr = Math.floor(Math.random() * 900000) + 100000; // 6 digit random
    const currencyCode = this.getCurrencyCode(order.currency);

    // Ensure total_order_value is formatted exactly as "150.00" or "19.90"
    // This is CRITICAL for signature matching. We treat it as string during signature.
    const totalOrderValueStr = Number(order.total_order_value).toFixed(2);

    // Prepare data for signature
    // Match PHP: $data = $args["random_nr"] . $args["platform_order_id"] . $args["total_order_value"] . $args["currency"];
    // Note: random_nr is number in JS, but string concatenation makes it string.
    const dataToSign = `${random_nr}${order.platform_order_id}${totalOrderValueStr}${currencyCode}`;

    const signature = crypto
      .createHmac('sha256', this.config.apiSecret)
      .update(dataToSign)
      .digest('base64');

    // Clean product names similarly to PHP
    // PHP does: $productNames .= $item['name'].';'; (adds ; after each, including last)
    const productNames = order.products
      .map(p => p.name.replace(/["']/g, ''))
      .map(name => name + ';')
      .join('');

    // General info object matching PHP structure
    const generalInfo = {
      discount_total: '0.00',
      discount_tax: '0.00',
      shipping_total: '0.00',
      shipping_tax: '0.00',
      cart_tax: '0.00',
      total: totalOrderValueStr,
      total_tax: '0.00',
      order_key: order.platform_order_id
    };

    // Prepare args. Note that everything becomes string in HTML inputs usually,
    // but we pass structured data for user verification steps if needed.
    const args = {
      API_key: this.config.apiKey,
      website_index: this.config.websiteIndex,
      use_adress: 0, // 0 = Use Billing Address, 1 = Use Shipping Address
      platform_order_id: order.platform_order_id,
      product_info: JSON.stringify(order.products),
      general_info: JSON.stringify(generalInfo),
      product_name: productNames,
      product_type: order.products[0].product_type,
      buyer_name: order.buyer.name,
      buyer_surname: order.buyer.surname,
      buyer_email: order.buyer.email,
      buyer_account_age: order.buyer.account_age,
      buyer_id_nr: order.buyer.id,
      buyer_phone: order.buyer.phone,
      billing_address: order.billing_address.address,
      billing_city: order.billing_address.city,
      billing_country: order.billing_address.country,
      billing_postcode: order.billing_address.postcode,
      shipping_address: order.shipping_address.address,
      shipping_city: order.shipping_address.city,
      shipping_country: order.shipping_address.country,
      shipping_postcode: order.shipping_address.postcode,
      total_order_value: totalOrderValueStr, // Send the formatted string
      currency: currencyCode,
      platform: 0,
      is_in_frame: 0,
      current_language: 0, // 0 for TR
      modul_version: '2.0.0',
      random_nr: random_nr,
      signature: signature
    };

    return args;
  }
}
