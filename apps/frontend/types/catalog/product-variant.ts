export interface ProductVariantResponse {
  id: string;
  sku: string;
  size?: string | null;
  color?: string | null;
  price_override?: number | null;
  stock_quantity: number;
  low_stock_threshold: number;
  image_url?: string | null;
}