// app/carrito/page.tsx
"use client";

import React, { useEffect, useState } from 'react';
import { CartLineItem } from '@/components/cart/cart-line-item';
import { CartSummary } from '@/components/cart/cart-summary';
import { getOrCreateSessionId } from '@/lib/sessions';
import { fetcher } from '@/lib/fetcher';
import { CartResponse, CartItemResponse } from '@/types/cart/cart';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const sessionId = getOrCreateSessionId();
    fetcher<CartResponse>(`/cart`, {
      headers: {
        ...(sessionId ? { "X-Session-ID": sessionId } : {}),
      },
    })
      .then((data: CartResponse) => setCart(data))
      .catch((err: unknown) => console.error("Error al cargar carrito:", err))
      .finally(() => setLoading(false));
  }, []);

  // NUEVA FUNCIÓN: Calcula el nuevo total y avisa al Navbar
  const dispatchCartUpdate = (items: CartItemResponse[]) => {
    const newCount = items.reduce((acc, item) => acc + (item.quantity || 0), 0);
    window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: newCount } }));
  };

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      await handleRemoveItem(itemId);
      return;
    }

    const sessionId = getOrCreateSessionId();
    try {
      const updatedItem = await fetcher<CartItemResponse>(`/cart/items/${itemId}`, {
        method: 'PUT',
        headers: {
          "Content-Type": "application/json",
          ...(sessionId ? { "X-Session-ID": sessionId } : {}),
        },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      // 1. Obtenemos el estado actual y calculamos los nuevos items antes de setear nada
      setCart((prevCart) => {
        if (!prevCart) return prevCart;
        
        const newItems = prevCart.cart_items.map((item) =>
          item.id === itemId ? updatedItem : item
        );
        
        // 2. Disparamos el evento AFUERA del return, pero usando setTimeout 
        // para asegurar que React termine el renderizado actual primero.
        setTimeout(() => dispatchCartUpdate(newItems), 0);

        return { ...prevCart, cart_items: newItems };
      });
    } catch (error) {
      console.error("Error al actualizar cantidad:", error);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    const sessionId = getOrCreateSessionId();
    try {
      await fetcher(`/cart/items/${itemId}`, {
        method: 'DELETE',
        headers: {
          ...(sessionId ? { "X-Session-ID": sessionId } : {}),
        },
      });

      setCart((prevCart) => {
        if (!prevCart) return prevCart;
        
        const newItems = prevCart.cart_items.filter((item) => item.id !== itemId);
        
        // Usamos setTimeout para evitar la colisión de renderizados
        setTimeout(() => dispatchCartUpdate(newItems), 0);

        return { ...prevCart, cart_items: newItems };
      });
    } catch (error) {
      console.error("Error al eliminar item:", error);
    }
  };

  if (loading) return <div className="p-12 text-center text-sm">Cargando carrito...</div>;
  if (!cart || !cart.cart_items || cart.cart_items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-black text-[hsl(var(--brand-secondary))]">Tu carrito está vacío</h2>
        <button onClick={() => router.push('/catalogo')} className="btn-primary mx-auto">
          Explorar Catálogo
        </button>
      </div>
    );
  }

  const subtotal = cart.cart_items.reduce((acc, item) => acc + item.unit_price * item.quantity, 0);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-2xl font-black text-[hsl(var(--brand-secondary))]">Carrito de Compras</h1>
        <div className="bg-white p-4 rounded-(--radius-l) border border-gray-100 shadow-sm">
          {cart.cart_items.map((item) => (
            <CartLineItem
              key={item.id}
              item={item}
              onUpdateQuantity={handleUpdateQuantity}
              onRemove={handleRemoveItem}
            />
          ))}
        </div>
      </div>

      <div>
        <CartSummary
          subtotal={subtotal}
          total={subtotal}
          onCheckout={() => router.push('/checkout')}
        />
      </div>
    </main>
  );
} 