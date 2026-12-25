// components/atoms/price-tag.tsx
import React from 'react';
import { formatCurrency } from '@/lib/format';

interface PriceTagProps {
  price: number;
  compareAtPrice?: number | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PriceTag({ price, compareAtPrice, size = 'md', className }: PriceTagProps) {
  const sizeClasses = {
    sm: { current: "text-base", compare: "text-xs" },
    md: { current: "text-xl", compare: "text-sm" },
    lg: { current: "text-3xl", compare: "text-lg" },
  };

  const hasDiscount = compareAtPrice && compareAtPrice > price;

  return (
    <div className={`flex items-baseline gap-2 ${className || ''}`}>
      <span className={`font-black text-[hsl(var(--brand-primary))] ${sizeClasses[size].current}`}>
        {formatCurrency(price)}
      </span>
      {hasDiscount && (
        <span className={`text-gray-400 line-through font-medium ${sizeClasses[size].compare}`}>
          {formatCurrency(compareAtPrice)}
        </span>
      )}
    </div>
  );
}