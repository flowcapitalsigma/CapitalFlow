import { fetcher } from "@/lib/fetcher";
import { notFound } from "next/navigation";
import { ProductResponse } from "@/types/catalog/product";
import { ProductShowroomClient } from "@/components/product/product-show-room-client";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;

  try {
    const product = await fetcher<ProductResponse>(`/catalog/products/${slug}`);
    const allProducts = await fetcher<ProductResponse[]>('/catalog/products?featured=true');
    
    if (!product) return notFound();

    const currentIndex = allProducts.findIndex(p => p.id === product.id);
    const nextProduct = allProducts[currentIndex + 1] || null;
    const prevProduct = allProducts[currentIndex - 1] || null;

    return (
      <ProductShowroomClient 
        product={product} 
        nextProduct={nextProduct} 
        prevProduct={prevProduct} 
      />
    );
  } catch (error) {
    console.error("Error fetching product:", error);
    return notFound();
  }
}