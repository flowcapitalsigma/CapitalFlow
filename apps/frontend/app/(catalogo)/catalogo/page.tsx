import { fetcher } from '@/lib/fetcher';
import { ProductResponse } from '@/types/catalog/product';
import { CategoryResponse } from '@/types/catalog/category';
import { NaturalSearchResponse } from '@/types/search/nlp';
import CatalogoClient from '@/components/catalog/client';

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedSearchParams = await searchParams;
  const categorySlug = typeof resolvedSearchParams.category_slug === 'string' 
    ? resolvedSearchParams.category_slug 
    : 'todas';
  
  // Capturamos el parámetro 'q' que envía el componente de búsqueda del Navbar
  const searchQuery = typeof resolvedSearchParams.q === 'string' ? resolvedSearchParams.q : '';

  // 1. Fetch de categorías en el servidor
  let categories: CategoryResponse[] = [];
  try {
    categories = await fetcher<CategoryResponse[]>('/catalog/categories') || [];
  } catch (error) {
    console.error("Error al cargar categorías en el servidor:", error);
  }

  // 2. Fetch de productos (Dinámico: PLN si hay texto de búsqueda, o tradicional por categoría)
  let products: ProductResponse[] = [];
  try {
    if (searchQuery) {
      try {
        // Petición al endpoint de lenguaje natural en FastAPI
        const nlpData = await fetcher<NaturalSearchResponse>(
          '/catalog/nlp-search', 
          { 
            method: 'POST', 
            body: JSON.stringify({ query: searchQuery }) 
          }
        );
        products = nlpData?.products || [];
      } catch (nlpError) {
        console.warn("El buscador NLP falló, intentando búsqueda tradicional por texto o fallback:", nlpError);
        // Fallback opcional: si el endpoint de NLP falla, puedes hacer fetch a los productos generales
        const fallbackData = await fetcher<ProductResponse[] | { items: ProductResponse[] }>('/catalog/products');
        const allProds = Array.isArray(fallbackData) ? fallbackData : fallbackData?.items || [];
        // Filtrado básico local de emergencia si lo deseas
        products = allProds.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
      }
    } else {
      // Petición tradicional por categoría o general
      const endpoint = categorySlug !== 'todas'
        ? `/catalog/products?category_slug=${categorySlug}`
        : '/catalog/products';

      const productsData = await fetcher<ProductResponse[] | { items: ProductResponse[] }>(endpoint);
      
      products = Array.isArray(productsData)
        ? productsData
        : productsData?.items || [];
    }
  } catch (error) {
    console.error("Error al cargar productos en el servidor:", error);
  }

  // 3. Pasamos los datos al Client Component para renderizar la tienda de ropa
  return (
    <CatalogoClient 
      initialProducts={products} 
      categories={categories} 
      currentCategory={categorySlug} 
    />
  );
}