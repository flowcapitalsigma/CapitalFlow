// components/product/product-selector.tsx
"use client";

import React, { useState } from 'react';
import { fetcher } from '@/lib/fetcher';
import { getOrCreateSessionId } from '@/lib/sessions';
import { ProductDetailResponse } from '@/types/catalog/product';
import { ProductVariantResponse } from '@/types/catalog/product-variant';
import { CartResponse } from '@/types/cart/cart';

interface ProductSelectorProps {
  product: ProductDetailResponse;
}

export function ProductSelector({ product }: ProductSelectorProps) {
  // Resuelve dinámicamente si el backend manda 'variants' o 'product_variants'
  const availableVariants = 
    (product as any).variants || 
    product.product_variants || 
    [];

  // Seleccionamos la primera variante disponible por defecto
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantResponse | null>(
    availableVariants.length > 0 ? availableVariants[0] : null
  );
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      alert("Por favor selecciona una variante (Talla/Color).");
      return;
    }
    if (selectedVariant.stock_quantity <= 0) {
      alert("Lo sentimos, esta variante está agotada.");
      return;
    }

    setLoading(true);
    const sessionId = getOrCreateSessionId();

    try {
      // 1. Añadimos el ítem al carrito
      await fetcher('/cart/items', {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
          ...(sessionId ? { "X-Session-ID": sessionId } : {}),
        },
        body: JSON.stringify({
          product_variant_id: selectedVariant.id,
          quantity: quantity,
        }),
      });

      // 2. Hacemos fetch al carrito completo para obtener el conteo correcto
      const fullCart = await fetcher<CartResponse>('/cart', {
        method: 'GET',
        headers: {
          "Content-Type": "application/json",
          ...(sessionId ? { "X-Session-ID": sessionId } : {}),
        },
      });

      // 3. Avisamos al Navbar que hay nuevos productos
      const newCount = fullCart.cart_items.reduce((acc, item) => acc + (item.quantity || 0), 0);
      window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: newCount } }));

      alert("¡Producto agregado al carrito con éxito!");
    } catch (error) {
      console.error("Error al guardar en el carrito:", error);
      alert("Hubo un error al agregar el producto.");
    } finally {
      setLoading(false);
    }
  };

  if (availableVariants.length === 0) {
    return <div className="text-black/60 font-bold text-sm mt-4">No hay variantes disponibles para este producto.</div>;
  }

  return (
    <div className="space-y-6 pt-4 border-t-2 border-black/10">
      {/* Selector de Variantes */}
      <div className="space-y-2">
        <label className="text-xs font-black uppercase tracking-wider text-black/60">
          Selecciona Talla / Color:
        </label>
        <div className="grid grid-cols-2 gap-3">
          {availableVariants.map((variant: ProductVariantResponse) => {
            const isSelected = selectedVariant?.id === variant.id;
            const isOutOfStock = variant.stock_quantity <= 0;

            return (
              <button
                key={variant.id}
                disabled={isOutOfStock}
                onClick={() => setSelectedVariant(variant)}
                type="button"
                className={`p-3 border-2 text-left transition-all ${
                  isSelected
                    ? 'border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ring-2 ring-black'
                    : 'border-black/20 bg-white/60 hover:border-black'
                } ${isOutOfStock ? 'opacity-40 cursor-not-allowed bg-gray-100' : 'cursor-pointer'}`}
              >
                <div className="font-black text-sm text-black flex items-center gap-1">
                  {variant.size && <span>{variant.size}</span>}
                  {variant.color && <span className="text-black/60 font-bold">/ {variant.color}</span>}
                </div>
                <div className="text-[11px] font-bold text-black/50 mt-1">
                  Stock: {variant.stock_quantity}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selector de Cantidad y Botón */}
      <div className="flex gap-4">
        <div className="flex items-center border-2 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] h-12">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            type="button"
            className="px-4 h-full text-black hover:bg-black/5 font-black transition-colors"
          >
            -
          </button>
          <span className="px-4 font-black text-black">{quantity}</span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            type="button"
            className="px-4 h-full text-black hover:bg-black/5 font-black transition-colors"
          >
            +
          </button>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={loading}
          type="button"
          className={`flex-1 font-black uppercase tracking-wider py-3 px-6 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all text-sm ${
            loading
              ? 'bg-gray-200 text-black/40 cursor-not-allowed shadow-none'
              : 'bg-black text-white hover:bg-neutral-800 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
          }`}
        >
          {loading ? 'Agregando...' : 'Añadir al Carrito'}
        </button>
      </div>
    </div>
  );
}