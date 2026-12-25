import { CategoryResponse } from './category';
import { ProductVariantResponse } from './product-variant';

export interface ProductResponse {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  base_price: number;
  compare_at_price?: number | null;
  status: string;
  featured: boolean;
  created_at: string; 
  categories?: CategoryResponse[]; 
  product_variants?: ProductVariantResponse[];
}

export interface ProductDetailResponse extends ProductResponse {
  category_slug: CategoryResponse[];
  product_variants: ProductVariantResponse[];
}