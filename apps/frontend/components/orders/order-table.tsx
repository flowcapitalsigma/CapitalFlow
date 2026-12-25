// components/admin/orders-table.tsx
import React from 'react';
import { OrderResponse } from '@/types/checkout/order'; 
import { formatCurrency } from '@/lib/format';

interface OrdersTableProps {
  orders: OrderResponse[];
  onConfirmCod?: (orderId: string) => void;
}

export function OrdersTable({ orders, onConfirmCod }: OrdersTableProps) {
  return (
    <div className="overflow-x-auto bg-white rounded-[var(--radius-l)] border border-gray-100 shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 border-b border-gray-100 text-xs uppercase text-gray-500 font-bold">
          <tr>
            <th className="p-4">Pedido #</th>
            <th className="p-4">Total</th>
            <th className="p-4">Estado</th>
            <th className="p-4">Método de Pago</th>
            <th className="p-4 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-gray-50/50">
              <td className="p-4 font-bold text-[hsl(var(--brand-secondary))]">{order.order_number}</td>
              <td className="p-4 font-black text-[hsl(var(--brand-primary))]">{formatCurrency(order.total)}</td>
              <td className="p-4">
                <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-bold uppercase bg-gray-100 text-gray-800">
                  {order.status}
                </span>
              </td>
              <td className="p-4 text-gray-600 uppercase text-xs font-bold">{order.payment_method}</td>
              <td className="p-4 text-right">
                {onConfirmCod && order.payment_method === 'cod' && order.status === 'pending' && (
                  <button
                    onClick={() => onConfirmCod(order.id)}
                    className="bg-[hsl(var(--success))] text-white text-xs font-bold px-3 py-1.5 rounded-[var(--radius-m)] hover:opacity-90 transition-opacity"
                  >
                    Confirmar COD
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}