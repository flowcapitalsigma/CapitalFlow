// components/atoms/input.tsx
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', id, ...props }: InputProps) {
  const inputId = id || props.name;

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-bold uppercase tracking-wider text-[hsl(var(--brand-secondary))]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full px-4 py-3 bg-[hsl(var(--bg-base))] border border-gray-200 rounded-[var(--radius-m)] text-[hsl(var(--brand-secondary))] placeholder:text-gray-400 focus:outline-none focus:border-[hsl(var(--brand-primary))] focus:ring-1 focus:ring-[hsl(var(--brand-primary))] transition-all text-sm ${
          error ? 'border-[hsl(var(--error))] focus:border-[hsl(var(--error))] focus:ring-[hsl(var(--error))]' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[hsl(var(--error))] font-medium">{error}</p>}
    </div>
  );
}