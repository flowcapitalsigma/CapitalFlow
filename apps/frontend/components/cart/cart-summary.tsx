// components/cart/cart-summary.tsx
import React from 'react';
import { formatCurrency } from '@/lib/format';
import { Button } from '@/components/atoms/button';

interface CartSummaryProps {
  subtotal: number;
  discount?: number;
  shipping?: number;
  total: number;
  onCheckout: () => void;
}

export function CartSummary({ subtotal, discount = 0, shipping = 0, total, onCheckout }: CartSummaryProps) {
  return (
    <div className="bg-white p-6 rounded-[var(--radius-l)] border border-gray-100 shadow-sm space-y-4">
      <h3 className="font-black text-lg text-[hsl(var(--brand-secondary))] uppercase tracking-tight">Resumen de Orden</h3>
      
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="font-bold text-[hsl(var(--brand-secondary))]">{formatCurrency(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-[hsl(var(--success))] font-bold">
            <span>Descuento aplicado</span>
            <span>-{formatCurrency(discount)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Envío estimado</span>
          <span className="font-bold text-[hsl(var(--brand-secondary))]">{shipping === 0 ? 'Gratis' : formatCurrency(shipping)}</span>
        </div>
        <div className="border-t border-gray-100 pt-3 flex justify-between text-base font-black text-[hsl(var(--brand-secondary))]">
          <span>Total</span>
          <span className="text-[hsl(var(--brand-primary))]">{formatCurrency(total)}</span>
        </div>
      </div>

      <Button variant="primary" fullWidth onClick={onCheckout}>
        Proceder al Checkout
      </Button>
    </div>
  );
}