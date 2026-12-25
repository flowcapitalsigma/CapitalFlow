"use client";

import React, { useState } from 'react';
import { ProductResponse } from '@/types/catalog/product';
import { useCartStore } from '@/lib/cart-store';
import { ProductVariantResponse } from '@/types/catalog/product-variant';
import { getOrCreateSessionId } from '@/lib/sessions';
import { fetcher } from '@/lib/fetcher';
import { ProductModal } from './productModal';
import { CartResponse } from '@/types/cart/cart'; // Asegúrate de importar el tipo de respuesta del carrito

interface ProductCardProps {
  product: ProductResponse;
}

export function ProductCard({ product }: ProductCardProps) {
  // Opcional: si manejas una acción en tu store para sincronizar todo el carrito
  // const setCartItems = useCartStore((state) => state.setCartItems); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imgSrc, setImgSrc] = useState(`/api/products/${product.slug}/image`);

  const handleAddToCartBackend = async (variantId: string, quantity: number): Promise<CartResponse> => {
    const sessionId = getOrCreateSessionId();
    // Hacemos que el fetcher devuelva la respuesta actualizada del carrito que manda FastAPI
    return await fetcher<CartResponse>('/cart/items', {
      method: 'POST',
      headers: {
        "Content-Type": "application/json",
        ...(sessionId ? { "X-Session-ID": sessionId } : {}),
      },
      body: JSON.stringify({
        product_variant_id: variantId,
        quantity: quantity,
      }),
    });
  };

  const handleModalConfirm = async (variant: ProductVariantResponse, quantity: number) => {
    try {
      // 1. Guardamos en el backend y obtenemos el carrito real actualizado
      const updatedCart = await handleAddToCartBackend(variant.id, quantity);

      // 2. Si manejas un método en tu Zustand para sincronizar los items del backend:
      // setCartItems(updatedCart.cart_items);

      setIsModalOpen(false);
      alert("¡Producto agregado al carrito con éxito!");
    } catch (error) {
      console.error("Error al guardar en el carrito:", error);
      alert("Hubo un error al agregar el producto.");
    }
  };

  return (
    <>
      <div className="product-card group bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
        <div>
          <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 cursor-pointer" onClick={() => setIsModalOpen(true)}>
            <img 
              src={imgSrc} 
              alt={product.name} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              onError={() => setImgSrc('/placeholder.webp')}
            />
          </div>
          
          <div className="p-6 space-y-3">
            <h4 
              onClick={() => setIsModalOpen(true)}
              className="font-bold text-xl tracking-tight text-gray-900 leading-tight cursor-pointer hover:text-orange-600 transition-colors"
            >
              {product.name}
            </h4>
            
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-black text-orange-600">
                ${product.base_price}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 pt-0 flex gap-2">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full bg-gray-900 hover:bg-orange-600 text-white font-bold py-3 rounded-lg shadow-lg active:scale-95 transition-all text-sm"
          >
            Ver Tallas y Colores
          </button>
        </div>
      </div>

      <ProductModal
        productSlug={product.slug}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleModalConfirm}
      />
    </>
  );
}