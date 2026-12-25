// app/checkout/page.tsx
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/atoms/button';
import { Input } from '@/components/atoms/input';
import { PaymentMethodSelector } from '@/components/checkout/payment-method-selector';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'stripe'>('stripe');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCompleteOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulación de proceso de orden y redirección a gracias
    setTimeout(() => {
      setLoading(false);
      router.push('/checkout/gracias/ORD-12345');
    }, 1000);
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-black text-[hsl(var(--brand-secondary))]">Finalizar Compra</h1>
      
      <form onSubmit={handleCompleteOrder} className="bg-white p-6 rounded-[var(--radius-l)] border border-gray-100 shadow-sm space-y-6">
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase text-[hsl(var(--brand-secondary))]">Dirección de Envío</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Nombre completo" placeholder="Juan Pérez" required />
            <Input label="Teléfono" placeholder="5512345678" required />
          </div>
          <Input label="Calle y Número" placeholder="Av. Insurgentes Sur 123" required />
          <div className="grid grid-cols-3 gap-4">
            <Input label="Ciudad" placeholder="CDMX" required />
            <Input label="Estado" placeholder="CDMX" required />
            <Input label="Código Postal" placeholder="03100" required />
          </div>
        </div>

        <PaymentMethodSelector
          selectedMethod={paymentMethod}
          onSelect={setPaymentMethod}
          isCdmx={true}
        />

        <Button type="submit" variant="primary" fullWidth disabled={loading}>
          {loading ? "Procesando..." : "Completar Orden"}
        </Button>
      </form>
    </main>
  );
}