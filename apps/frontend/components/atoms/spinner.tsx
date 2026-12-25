// components/atoms/spinner.tsx
import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
}

export function Spinner({ size = 'md' }: SpinnerProps) {
  const sizes = {
    sm: "w-4 h-4 border-2",
    md: "w-6 h-6 border-2",
    lg: "w-10 h-10 border-4",
  };

  return (
    <div
      className={`${sizes[size]} border-gray-200 border-t-[hsl(var(--brand-primary))] rounded-full animate-spin`}
      role="status"
      aria-label="Cargando"
    />
  );
}