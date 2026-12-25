import Link from "next/link";
import { ProductResponse } from "@/types/catalog/product";
import { CategoryResponse } from "@/types/catalog/category";

function formatCurrency(amount?: number | null): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(amount ?? 0);
}

async function getProductsByCategory(categorySlug: string): Promise<ProductResponse[]> {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL;
    const res = await fetch(
      `${API_URL}/catalog/products?category_slug=${encodeURIComponent(categorySlug)}`,
      { cache: "no-store" }
    );

    if (!res.ok) return [];

    const data = await res.json();
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.items)) return data.items;

    return [];
  } catch (error) {
    console.error("Error al obtener productos por categoría:", error);
    return [];
  }
}

async function getCategoryInfo(categorySlug: string): Promise<CategoryResponse | null> {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL;
    const res = await fetch(
      `${API_URL}/catalog/categories/${encodeURIComponent(categorySlug)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;

    const category: CategoryResponse = await res.json();
    return category;
  } catch {
    return null;
  }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [products, categoryInfo] = await Promise.all([
    getProductsByCategory(slug),
    getCategoryInfo(slug),
  ]);

  const categoryName = categoryInfo?.name || slug.replace(/-/g, ' ');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* BREADCRUMB Y ENCABEZADO */}
      <div className="border-b border-gray-200 pb-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
          <Link href="/catalogo" className="hover:text-orange-600 transition-colors">
            Catálogo
          </Link>
          <span>/</span>
          <span className="text-orange-600">{categoryName}</span>
        </div>

        <h1 className="text-4xl font-display font-black tracking-tight text-gray-900 uppercase">
          {categoryName}
        </h1>
      </div>

      {/* RENDERIZADO DE PRODUCTOS */}
      {products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-(--radius-l) border border-dashed border-gray-200">
          <p className="text-lg font-bold text-gray-700">No hay prendas en esta categoría aún</p>
          <p className="text-sm text-gray-400 mt-1 mb-6">Explora otras secciones en nuestro catálogo completo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => {
            const imageUrl = product.product_variants?.[0]?.image_url;
            const hasDiscount = product.compare_at_price && product.compare_at_price > product.base_price;

            return (
              <Link
                key={product.id}
                href={`/producto/${product.slug}`}
                className="product-card group block hover:-translate-y-1"
              >
                <div className="relative w-full h-64 bg-gray-100 flex items-center justify-center overflow-hidden">
                  {hasDiscount && (
                    <span className="badge-scarcity absolute top-3 left-3 z-10">
                      Oferta
                    </span>
                  )}
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="text-xs font-bold uppercase text-gray-400">Sin Imagen</span>
                  )}
                </div>

                <div className="p-4 space-y-2">
                  <h2 className="font-bold text-base text-gray-900 truncate">
                    {product.name}
                  </h2>

                  <div className="flex items-center gap-2">
                    <p className="text-orange-600 font-black text-lg">
                      {formatCurrency(product.base_price)}
                    </p>
                    {hasDiscount && (
                      <p className="text-xs text-gray-400 line-through font-semibold">
                        {formatCurrency(product.compare_at_price)}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}