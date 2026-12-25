import { AddressBase } from '../address/address';

export interface CheckoutQuoteRequest {
  address: AddressBase;
  coupon_code?: string | null;
}

export interface ShippingOption {
  provider: string;
  carrier_name: string;
  price: number;
  delivery_time: string;
  distance_km?: number | null;
}

export interface CheckoutQuoteResponse {
  subtotal: number;
  discount_total: number;
  shipping_options: ShippingOption[];
  total: number;
}

export interface CheckoutCompleteRequest {
  session_id?: string | null;
  shipping_address_id: string;
  billing_address_id?: string | null;
  payment_method: string;
  coupon_code?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  referral_code?: string | null;
  notes?: string | null;
}