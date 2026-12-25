import { ProductResponse } from '@/types/catalog/product';

export interface ParsedFiltersResponse {
  query_text?: string;
  category_slug?: string;
  color?: string;
  size?: string;
  gender?: string;
  max_price?: number;
}

export interface NaturalSearchResponse {
  filters_applied: ParsedFiltersResponse;
  products: ProductResponse[];
}

export interface NaturalSearchPayload {
  query: string;
}