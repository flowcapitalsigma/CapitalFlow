// components/molecules/coupon-form.tsx
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/atoms/button';
import { Input } from '@/components/atoms/input';

interface CouponFormProps {
  onApplyCoupon: (code: string) => Promise<void>;
  isLoading?: boolean;
}

export function CouponForm({ onApplyCoupon, isLoading = false }: CouponFormProps) {
  const [code, setCode] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    await onApplyCoupon(code.trim().toUpperCase());
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 items-end">
      <div className="flex-1">
        <Input
          label="Código de Promoción"
          placeholder="Ej. CAPITAL10"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </div>
      <Button type="submit" variant="outline" disabled={isLoading} className="h-[46px]">
        {isLoading ? "Validando..." : "Aplicar"}
      </Button>
    </form>
  );
}