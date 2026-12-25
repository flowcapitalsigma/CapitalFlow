// components/atoms/button.tsx
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  fullWidth?: boolean;
}

export function Button({
  children,
  variant = 'primary',
  fullWidth = false,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const variants = {
    primary: "btn-primary", // Usa tu clase definida en @layer components
    secondary: "min-h-[48px] px-8 py-3 bg-[hsl(var(--brand-secondary))] text-white font-bold rounded-[var(--radius-m)] shadow-md transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
    outline: "min-h-[48px] px-8 py-3 border-2 border-[hsl(var(--brand-secondary))] text-[hsl(var(--brand-secondary))] font-bold rounded-[var(--radius-m)] hover:bg-[hsl(var(--brand-secondary))] hover:text-white transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
    danger: "min-h-[48px] px-8 py-3 bg-[hsl(var(--error))] text-white font-bold rounded-[var(--radius-m)] shadow-md transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
  };

  const widthStyle = fullWidth ? "w-full" : "";

  return (
    <button
      className={`${variants[variant]} ${widthStyle} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}