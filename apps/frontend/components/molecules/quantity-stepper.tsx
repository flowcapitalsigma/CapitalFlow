// components/molecules/quantity-stepper.tsx
import React from 'react';

interface QuantityStepperProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}

export function QuantityStepper({
  quantity,
  onIncrement,
  onDecrement,
  min = 1,
  max = 99,
  disabled = false,
}: QuantityStepperProps) {
  return (
    <div className="inline-flex items-center border border-gray-200 rounded-[var(--radius-m)] bg-[hsl(var(--bg-base))] overflow-hidden">
      <button
        type="button"
        onClick={onDecrement}
        disabled={disabled || quantity <= min}
        className="w-10 h-10 flex items-center justify-center text-[hsl(var(--brand-secondary))] hover:bg-gray-200 transition-colors disabled:opacity-30 disabled:pointer-events-none"
      >
        -
      </button>
      <span className="w-12 text-center font-bold text-sm text-[hsl(var(--brand-secondary))]">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={disabled || quantity >= max}
        className="w-10 h-10 flex items-center justify-center text-[hsl(var(--brand-secondary))] hover:bg-gray-200 transition-colors disabled:opacity-30 disabled:pointer-events-none"
      >
        +
      </button>
    </div>
  );
}