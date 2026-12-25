// components/checkout/shipping-option-selector.tsx
import React from 'react';
import { ShippingOption } from '@/types/checkout/checkout';
import { formatCurrency } from '@/lib/format';

interface ShippingOptionSelectorProps {
  options: ShippingOption[];
  selectedProvider: string;
  onSelect: (provider: string) => void;
}

export function ShippingOptionSelector({ options, selectedProvider, onSelect }: ShippingOptionSelectorProps) {
  return (
    <div className="space-y-3">
      <h4 className="font-bold text-xs uppercase tracking-wider text-[hsl(var(--brand-secondary))]">Método de Envío</h4>
      <div className="grid grid-cols-1 gap-3">
        {options.map((opt) => {
          const isSelected = opt.provider === selectedProvider;
          return (
            <div
              key={opt.provider}
              onClick={() => onSelect(opt.provider)}
              className={`p-4 rounded-[var(--radius-m)] border cursor-pointer transition-all flex justify-between items-center ${
                isSelected ? 'border-[hsl(var(--brand-primary))] bg-[hsl(var(--brand-primary)/0.02)]' : 'border-gray-200 bg-white'
              }`}
            >
              <div>
                <p className="font-bold text-sm text-[hsl(var(--brand-secondary))]">{opt.carrier_name}</p>
                <p className="text-xs text-gray-500">Tiempo estimado: {opt.delivery_time}</p>
              </div>
              <span className="font-black text-sm text-[hsl(var(--brand-primary))]">
                {opt.price === 0 ? 'Gratis' : formatCurrency(opt.price)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}