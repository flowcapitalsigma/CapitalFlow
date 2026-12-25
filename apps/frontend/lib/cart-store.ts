import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItemResponse } from '@/types/cart/cart'; // Ajusta la ruta según tu estructura

interface CartState {
  cart_items: CartItemResponse[];
  // Acciones simplificadas para el frontend
  addItem: (item: CartItemResponse) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart_items: [],
      
      addItem: (newItem) => {
        const currentItems = get().cart_items;
        // Buscamos si ya existe la misma variante en el carrito
        const existingIndex = currentItems.findIndex(
          (i) => i.product_variant_id === newItem.product_variant_id
        );

        if (existingIndex > -1) {
          const newItems = [...currentItems];
          // Sumamos la cantidad si ya existía
          newItems[existingIndex].quantity += newItem.quantity;
          set({ cart_items: newItems });
        } else {
          set({ cart_items: [...currentItems, newItem] });
        }
      },

      removeItem: (id) => {
        set({ cart_items: get().cart_items.filter((i) => i.id !== id) });
      },

      clearCart: () => set({ cart_items: [] }),
    }),
    { name: 'shopping-cart' }
  )
);