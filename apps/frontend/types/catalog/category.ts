export interface CategoryResponse {
  id: string;
  name: string;
  slug: string;
  parent_id?: string | null;
}