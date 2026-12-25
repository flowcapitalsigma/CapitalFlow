// app/admin/pedidos/page.tsx
"use client";

import React from 'react';
import { OrdersTable } from '@/components/orders/order-table';

export default function AdminOrdersPage() {
  // Datos de ejemplo o conectados a tu API admin
  const orders: any[] = [];

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-black text-[hsl(var(--brand-secondary))]">Administración de Pedidos</h1>
      <OrdersTable orders={orders} />
    </main>
  );
}