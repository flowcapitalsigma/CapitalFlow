export interface OrderItemResponse {
  id: string;
  product_variant_id: string;
  product_name_snapshot: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface OrderResponse {
  id: string;
  order_number: string;
  status: string;
  payment_method: string;
  subtotal: number;
  discount_total: number;
  shipping_cost: number;
  total: number;
  currency: string;
  shipping_address_id: string;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  created_at: Date;
  items: OrderItemResponse[];
}