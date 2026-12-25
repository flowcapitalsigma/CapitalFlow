'use client'

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, ArrowUpDown, Tag } from 'lucide-react';
import { ProductResponse } from '@/types/catalog/product';
import { CategoryResponse } from '@/types/catalog/category';

function formatCurrency(amount?: number | null): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(amount ?? 0);
}

interface CatalogoClientProps {
  initialProducts: ProductResponse[];
  categories: CategoryResponse[];
  currentCategory: string;
}

export default function CatalogoClient({ initialProducts, categories, currentCategory }: CatalogoClientProps) {
  const router = useRouter();

  // Estados de Filtro locales
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');

  // Al cambiar la categoría, actualizamos la URL para que el servidor haga el fetch automáticamente
  const handleCategoryChange = (newCategory: string) => {
    if (newCategory === 'todas') {
      router.push('/catalogo');
    } else {
      router.push(`/catalogo?category_slug=${newCategory}`);
    }
  };

  // Filtrar por texto y ordenar
  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((product) => {
        return (
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.base_price - b.base_price;
        if (sortBy === 'price-desc') return b.base_price - a.base_price;
        return 0;
      });
  }, [initialProducts, searchTerm, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-orange-600">
            Colección Completa
          </span>
          <h1 className="text-4xl font-display font-black tracking-tight text-gray-900 uppercase">
            Catálogo General
          </h1>
        </div>
        <p className="text-sm font-semibold text-gray-500">
          Mostrando <span className="text-gray-900 font-bold">{filteredProducts.length}</span> productos
        </p>
      </div>

      {/* CONTROLES Y FILTROS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* BUSCADOR */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Buscar prendas o estilos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-(--radius-m) text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        {/* SELECTOR DE CATEGORÍA */}
        <div className="relative">
          <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <select
            value={currentCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-(--radius-m) text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none font-medium capitalize"
          >
            <option value="todas">Todas las Categorías</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* ORDENAR POR */}
        <div className="relative">
          <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'price-asc' | 'price-desc')}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-(--radius-m) text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none font-medium"
          >
            <option value="default">Ordenar: Relevancia</option>
            <option value="price-asc">Precio: Menor a Mayor</option>
            <option value="price-desc">Precio: Mayor a Menor</option>
          </select>
        </div>
      </div>

      {/* PILLS DE ACCESO RÁPIDO */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => handleCategoryChange('todas')}
          className={`px-4 py-2 text-xs font-bold uppercase rounded-full transition-all whitespace-nowrap ${
            currentCategory === 'todas'
              ? 'bg-orange-600 text-white shadow-md'
              : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300'
          }`}
        >
          Todas
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryChange(cat.slug)}
            className={`px-4 py-2 text-xs font-bold uppercase rounded-full transition-all whitespace-nowrap ${
              currentCategory === cat.slug
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* GRID DE PRODUCTOS */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-(--radius-l) border border-dashed border-gray-200">
          <Tag className="mx-auto text-gray-300 mb-3" size={48} />
          <p className="text-lg font-bold text-gray-700">No se encontraron productos</p>
          <p className="text-sm text-gray-400 mt-1">Prueba seleccionando otra categoría o término de búsqueda.</p>
          <button
            onClick={() => { setSearchTerm(''); handleCategoryChange('todas'); }}
            className="btn-primary mx-auto mt-4"
          >
            Restablecer Filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const imageUrl = product.product_variants?.[0]?.image_url;
            const hasDiscount = product.compare_at_price && product.compare_at_price > product.base_price;

            return (
              <Link
                key={product.id}
                href={`/producto/${product.slug}`}
                className="product-card group block hover:-translate-y-1"
              >
                <div className="relative w-full h-64 bg-gray-100 flex items-center justify-center overflow-hidden">
                  {hasDiscount && (
                    <span className="badge-scarcity absolute top-3 left-3 z-10">
                      Oferta
                    </span>
                  )}
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="text-xs font-bold uppercase text-gray-400">Sin Imagen</span>
                  )}
                </div>

                <div className="p-4 space-y-2">
                  <h2 className="font-bold text-base text-gray-900 truncate">
                    {product.name}
                  </h2>

                  <div className="flex items-center gap-2">
                    <p className="text-orange-600 font-black text-lg">
                      {formatCurrency(product.base_price)}
                    </p>
                    {hasDiscount && (
                      <p className="text-xs text-gray-400 line-through font-semibold">
                        {formatCurrency(product.compare_at_price)}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}