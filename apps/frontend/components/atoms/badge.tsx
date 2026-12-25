// components/atoms/badge.tsx
import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'scarcity';
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  const variants = {
    default: "bg-gray-100 text-gray-800",
    success: "bg-[hsl(var(--success)/0.1)] text-[hsl(var(--success))] font-bold",
    warning: "bg-[hsl(var(--brand-primary)/0.1)] text-[hsl(var(--brand-primary))] font-bold",
    danger: "bg-[hsl(var(--error)/0.1)] text-[hsl(var(--error))] font-bold",
    scarcity: "badge-scarcity", // Usa tu clase definida en globals.css
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs uppercase tracking-wide ${variants[variant]}`}>
      {children}
    </span>
  );
}