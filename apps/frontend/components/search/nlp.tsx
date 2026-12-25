'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function NaturalSearchNavbar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Inicializamos el input con el valor actual de la URL si ya existe una búsqueda previa
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);

    // Creamos los parámetros de búsqueda manteniendo o actualizando 'q'
    const params = new URLSearchParams(searchParams.toString());
    params.set('q', query);

    // Redirigimos al catálogo enviando la consulta en lenguaje natural
    router.push(`/catalogo?${params.toString()}`);
    
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSearch} className="relative flex items-center w-full max-w-md">
      <div className="relative w-full">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Busca por ej. 'Chamarra negra de piel para hombre'..."
          className="w-full px-4 py-2 pl-4 pr-12 text-sm bg-gray-50 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all shadow-inner"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 text-xs font-medium text-white bg-black rounded-full hover:bg-gray-800 transition-colors disabled:opacity-50"
        >
          {isLoading ? '...' : '🔍'}
        </button>
      </div>
    </form>
  );
}