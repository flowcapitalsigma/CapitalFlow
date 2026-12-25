'use client'

import Link from "next/link";
import { motion } from "framer-motion";
import { ProductSelector } from "@/components/product/product-selector";
import { ProductImageCarousel } from "@/components/product/product-image-carousel";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PriceTag } from "@/components/atoms/price-tag";
import { ProductDetailResponse, ProductResponse } from "@/types/catalog/product";

interface ShowroomProps {
  product: ProductResponse;
  nextProduct: ProductResponse | null;
  prevProduct: ProductResponse | null;
}

export function ProductShowroomClient({ product, nextProduct, prevProduct }: ShowroomProps) {
  // Extraemos de manera segura las imágenes desde las variantes del producto
  const productImages = product.product_variants
    ?.map((v) => v.image_url)
    .filter((img): img is string => Boolean(img)) ?? [];

  // Preparamos el objeto para que cumpla estrictamente con ProductDetailResponse
  const detailProduct: ProductDetailResponse = {
    ...product,
    categories: product.categories ?? [],
    product_variants: product.product_variants ?? [],
    category_slug: product.categories ?? [], 
  };

  return (
    <main className="bg-concrete min-h-screen pt-20">
      {/* NAVEGACIÓN BRUTALISTA IZQUIERDA (Anterior) */}
      {prevProduct && (
        <div className="fixed top-1/2 left-4 z-20 hidden md:block -translate-y-1/2">
          <Link 
            href={`/producto/${prevProduct.slug}`} 
            className="btn-primary p-4! shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]! opacity-20 hover:opacity-100 transition-opacity flex items-center justify-center bg-white border-2 border-black"
            title={prevProduct.name}
          >
            <ArrowLeft size={24} />
          </Link>
        </div>
      )}

      {/* NAVEGACIÓN BRUTALISTA DERECHA (Siguiente) */}
      {nextProduct && (
        <div className="fixed top-1/2 right-4 z-20 hidden md:block -translate-y-1/2">
          <Link 
            href={`/producto/${nextProduct.slug}`} 
            className="btn-primary p-4! shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]! opacity-20 hover:opacity-100 transition-opacity flex items-center justify-center bg-white border-2 border-black"
            title={nextProduct.name}
          >
            <ArrowRight size={24} />
          </Link>
        </div>
      )}

      <div className="max-w-360 mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* LADO IZQUIERDO: EL PEDESTAL */}
        <div className="lg:col-span-7 relative">
          <motion.div 
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="aspect-square bg-white border-4 border-black shadow-[20px_20px_0px_0px_rgba(0,0,0,1)]! overflow-hidden"
          >
            <ProductImageCarousel 
              images={productImages}
              alt={product.name} 
            />
          </motion.div>
        </div>

        {/* LADO DERECHO: DETALLES TÉCNICOS */}
        <div className="lg:col-span-5 space-y-8 bg-white/40 p-10 border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]!">
          <header className="space-y-2">
            <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase leading-none text-black">
              {product.name}
            </h1>
            <p className="text-black/60 font-bold border-l-4 border-black pl-4 italic">
              {product.description}
            </p>
          </header>

          <div className="flex items-baseline gap-6 border-y-2 border-black/5 py-6">
            <PriceTag price={product.base_price} size="lg" />
            
            {product.compare_at_price !== null && 
             product.compare_at_price !== undefined && 
             product.compare_at_price > product.base_price && (
              <span className="text-black/30 line-through font-black text-xl">
                ${product.compare_at_price}
              </span>
            )}
          </div>

          <ProductSelector product={detailProduct} />
        </div>
      </div>
    </main>
  );
}