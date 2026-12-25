// components/cart/cart-line-item.tsx
import React from 'react';
import { CartItemResponse } from '@/types/cart/cart';
import { formatCurrency } from '@/lib/format';
import { QuantityStepper } from '@/components/molecules/quantity-stepper';

interface CartLineItemProps {
  item: CartItemResponse;
  onUpdateQuantity: (itemId: string, newQuantity: number) => void;
  onRemove: (itemId: string) => void;
}

export function CartLineItem({ item, onUpdateQuantity, onRemove }: CartLineItemProps) {
  const handleDecrement = () => {
    if (item.quantity > 1) {
      onUpdateQuantity(item.id, item.quantity - 1);
    } else {
      // Si la cantidad llega a 0, se elimina del todo
      onRemove(item.id);
    }
  };

  return (
    <div className="flex gap-4 py-4 border-b border-gray-100 items-center">
      <div className="w-20 h-24 bg-gray-100 rounded-(--radius-m) overflow-hidden flex-shrink-0">
        <img
          src={item.product_variants?.image_url || '/placeholder.webp'}
          alt={item.product_variants?.sku || 'Producto'}
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="flex-1 space-y-1">
        <h4 className="font-bold text-[hsl(var(--brand-secondary))]">
          SKU: {item.product_variants?.sku}
        </h4>
        <p className="text-xs text-gray-500">
          {item.product_variants?.size && `Talla: ${item.product_variants.size}`} 
          {item.product_variants?.color && ` / Color: ${item.product_variants.color}`}
        </p>
        <div className="font-black text-[hsl(var(--brand-primary))]">
          {formatCurrency(item.unit_price)}
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <button
          onClick={() => onRemove(item.id)}
          className="text-xs text-red-500 hover:underline font-medium"
        >
          Eliminar
        </button>
        <QuantityStepper
          quantity={item.quantity}
          onIncrement={() => onUpdateQuantity(item.id, item.quantity + 1)}
          onDecrement={handleDecrement}
        />
      </div>
    </div>
  );
}