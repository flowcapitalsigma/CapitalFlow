// lib/api/catalog.ts (o lib/api.ts si lo manejas en un solo archivo)
import { ProductResponse, ProductDetailResponse } from "@/types/catalog/product";
import { CategoryResponse } from "@/types/catalog/category";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Obtiene los productos (por ejemplo, los destacados para el Home)
 */
export async function getFeaturedProducts(): Promise<ProductResponse[]> {
  try {
    const response = await fetch(`${API_URL}/catalog/products?featured=true`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      console.warn(`Error en la API: ${response.statusText}`);
      return [];
    }

    return await response.json();
  } catch (error) {
    console.error("No se pudo conectar con el backend de FastAPI:", error);
    return [];
  }
}

/**
 * Obtiene el detalle completo de un producto por su slug (usa ProductDetailResponse)
 */
export async function getProductBySlug(slug: string): Promise<ProductDetailResponse | null> {
  try {
    const response = await fetch(`${API_URL}/catalog/products/${slug}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      next: { revalidate: 60 },
    });

    if (!response.ok) return null;

    return await response.json();
  } catch (error) {
    console.error(`Error al cargar el producto ${slug}:`, error);
    return null;
  }
}

/**
 * Obtiene las categorías del catálogo
 */
export async function getCategories(): Promise<CategoryResponse[]> {
  try {
    const response = await fetch(`${API_URL}/catalog/categories`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      next: { revalidate: 300 },
    });

    if (!response.ok) return [];

    return await response.json();
  } catch (error) {
    console.error("Error al cargar categorías:", error);
    return [];
  }
}