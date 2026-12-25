// app/checkout/gracias/[orderNumber]/page.tsx
import Link from 'next/link';

interface PageProps {
  params: Promise<{ orderNumber: string }>;
}

export default async function GraciasPage({ params }: PageProps) {
  const { orderNumber } = await params;

  return (
    <main className="max-w-xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="bg-white p-8 rounded-[var(--radius-l)] border border-gray-100 shadow-sm space-y-4">
        <h1 className="text-3xl font-black text-[hsl(var(--brand-secondary))]">¡Gracias por tu compra!</h1>
        <p className="text-gray-600 text-sm">
          Tu pedido <span className="font-bold text-[hsl(var(--brand-primary))]">#{orderNumber}</span> ha sido registrado exitosamente.
        </p>
        <div className="pt-4">
          <Link href="/" className="btn-primary inline-flex">
            Regresar al Inicio
          </Link>
        </div>
      </div>
    </main>
  );
}