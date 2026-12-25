// components/product/add-to-cart-action.tsx
"use client";

import React, { useState } from 'react';
import { ProductModal } from '@/components/catalog/productModal'; // Ajusta la ruta a tu modal
import { fetcher } from '@/lib/fetcher';
import { getOrCreateSessionId } from '@/lib/sessions';
import { ProductVariantResponse } from '@/types/catalog/product-variant';
import { CartResponse } from '@/types/cart/cart';

interface AddToCartActionProps {
  productSlug: string;
}

export function AddToCartAction({ productSlug }: AddToCartActionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddToCartBackend = async (variantId: string, quantity: number): Promise<CartResponse> => {
    const sessionId = getOrCreateSessionId();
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
      const updatedCart = await handleAddToCartBackend(variant.id, quantity);
      
      // Avisamos al Navbar que hay nuevos productos
      const newCount = updatedCart.cart_items.reduce((acc, item) => acc + (item.quantity || 0), 0);
      window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: newCount } }));

      setIsModalOpen(false);
      alert("¡Producto agregado al carrito con éxito!");
    } catch (error) {
      console.error("Error al guardar en el carrito:", error);
      alert("Hubo un error al agregar el producto.");
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsModalOpen(true)}
        className="btn-primary w-full"
      >
        Añadir al Carrito
      </button>

      <ProductModal
        productSlug={productSlug}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleModalConfirm}
      />
    </>
  );
}