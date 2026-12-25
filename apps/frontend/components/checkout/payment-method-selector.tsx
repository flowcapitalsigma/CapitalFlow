// components/checkout/payment-method-selector.tsx
import React from 'react';

interface PaymentMethodSelectorProps {
  selectedMethod: 'cod' | 'stripe';
  onSelect: (method: 'cod' | 'stripe') => void;
  isCdmx: boolean;
}

export function PaymentMethodSelector({ selectedMethod, onSelect, isCdmx }: PaymentMethodSelectorProps) {
  return (
    <div className="space-y-3">
      <h4 className="font-bold text-xs uppercase tracking-wider text-[hsl(var(--brand-secondary))]">Método de Pago</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {isCdmx && (
          <div
            onClick={() => onSelect('cod')}
            className={`p-4 rounded-[var(--radius-m)] border cursor-pointer transition-all ${
              selectedMethod === 'cod' ? 'border-[hsl(var(--brand-primary))] bg-[hsl(var(--brand-primary)/0.02)]' : 'border-gray-200 bg-white'
            }`}
          >
            <p className="font-bold text-sm text-[hsl(var(--brand-secondary))]">Pago Contraentrega</p>
            <p className="text-xs text-gray-500">Paga al recibir en CDMX</p>
          </div>
        )}
        <div
          onClick={() => onSelect('stripe')}
          className={`p-4 rounded-[var(--radius-m)] border cursor-pointer transition-all ${
            selectedMethod === 'stripe' ? 'border-[hsl(var(--brand-primary))] bg-[hsl(var(--brand-primary)/0.02)]' : 'border-gray-200 bg-white'
          }`}
        >
          <p className="font-bold text-sm text-[hsl(var(--brand-secondary))]">Tarjeta / Stripe</p>
          <p className="text-xs text-gray-500">Pago seguro en línea</p>
        </div>
      </div>
    </div>
  );
}