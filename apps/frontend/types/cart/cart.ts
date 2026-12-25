import { ProductVariantResponse } from '../catalog/product-variant';

export interface CartItem {
  id: string;
  cart_id: string;
  product_variant_id: string;
  quantity: number;
  unit_price: number;
  variant?: {
    id: string;
    sku: string;
    size?: string;
    color?: string;
    image_url?: string;
    products?: {
      name: string;
      slug: string;
    };
  };
}

export interface CartItemCreate {
  product_variant_id: string;
  quantity: number;
}

export interface CartItemUpdate {
  quantity: number;
}

export interface CartItemResponse {
  id: string;
  cart_id: string;
  product_variant_id: string;
  quantity: number;
  unit_price: number;
  product_variants: ProductVariantResponse; 
}

export interface CartResponse {
  id: string;
  user_id?: string | null;
  session_id?: string | null;
  status: string;
  cart_items: CartItemResponse[];
  created_at: string;
  updated_at: string;
}