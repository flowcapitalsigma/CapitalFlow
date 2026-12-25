"use client";

import React, { useState, useEffect } from 'react';
import { ProductDetailResponse } from '@/types/catalog/product';
import { fetcher } from '@/lib/fetcher';
import { ProductVariantResponse } from '@/types/catalog/product-variant';

interface ProductModalProps {
  productSlug: string;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (variant: ProductVariantResponse, quantity: number) => void;
}

export function ProductModal({ productSlug, isOpen, onClose, onConfirm }: ProductModalProps) {
  const [productDetail, setProductDetail] = useState<ProductDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'variants' | 'details'>('variants');
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantResponse | null>(null);
  const [quantity, setQuantity] = useState(1);

  // Cada vez que se abre el modal, hacemos el fetch del detalle completo del producto
  useEffect(() => {
    if (isOpen && productSlug) {
      setLoading(true);
      fetcher<ProductDetailResponse>(`/catalog/products/${productSlug}`)
        .then((data) => {
          setProductDetail(data);
          // Seleccionamos por defecto la primera variante disponible si existe
          if (data.product_variants && data.product_variants.length > 0) {
            setSelectedVariant(data.product_variants[0]);
          }
        })
        .catch((err) => {
          console.error("Error al cargar las variantes del producto:", err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen, productSlug]);

  if (!isOpen) return null;

  const handleAdd = () => {
    if (!selectedVariant) {
      alert("Por favor selecciona una variante (Talla/Color).");
      return;
    }
    if (selectedVariant.stock_quantity <= 0) {
      alert("Lo sentimos, esta variante está agotada.");
      return;
    }
    onConfirm(selectedVariant, quantity);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative overflow-hidden">
        
        {/* Cabecera */}
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h3 className="text-xl font-black uppercase tracking-tight text-gray-900">
              {productDetail ? productDetail.name : "Cargando..."}
            </h3>
            <p className="text-xs text-orange-600 font-semibold">
              {productDetail ? `$${productDetail.base_price} MXN` : '...'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 font-bold text-2xl p-1 transition-colors"
          >
            &times;
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-gray-500 font-medium">
            Cargando opciones del producto...
          </div>
        ) : (
          <>
            {/* Sistema de Pestañas */}
            <div className="flex border-b border-gray-100 text-sm font-bold">
              <button
                onClick={() => setActiveTab('variants')}
                className={`flex-1 pb-3 border-b-2 transition-all ${
                  activeTab === 'variants' 
                    ? 'border-orange-600 text-orange-600' 
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Seleccionar Talla y Color
              </button>
              <button
                onClick={() => setActiveTab('details')}
                className={`flex-1 pb-3 border-b-2 transition-all ${
                  activeTab === 'details' 
                    ? 'border-orange-600 text-orange-600' 
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Ficha Técnica
              </button>
            </div>

            {/* Pestaña Variantes (Talla, Color y Stock) */}
            {activeTab === 'variants' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Opciones Disponibles:
                  </label>
                  
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {productDetail?.product_variants?.map((variant) => {
                      const isSelected = selectedVariant?.id === variant.id;
                      const isOutOfStock = variant.stock_quantity <= 0;

                      return (
                        <button
                          key={variant.id}
                          disabled={isOutOfStock}
                          onClick={() => setSelectedVariant(variant)}
                          className={`p-3 border rounded-xl text-left transition-all ${
                            isSelected 
                              ? 'border-orange-600 bg-orange-50/60 ring-2 ring-orange-600/20' 
                              : 'border-gray-200 hover:border-gray-300'
                          } ${isOutOfStock ? 'opacity-40 cursor-not-allowed bg-gray-50' : 'cursor-pointer'}`}
                        >
                          <div className="font-bold text-sm text-gray-900 flex items-center gap-1">
                            {variant.size && <span>Talla: {variant.size}</span>}
                            {variant.color && <span className="text-gray-500 font-medium">/ {variant.color}</span>}
                          </div>
                          <div className="text-[11px] text-gray-500 mt-1 flex justify-between">
                            <span>Stock: {variant.stock_quantity}</span>
                            <span className="font-mono text-gray-400">{variant.sku}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selector de Cantidad */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Cantidad:</span>
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-1 text-gray-600 hover:bg-gray-200 font-bold transition-colors"
                    >
                      -
                    </button>
                    <span className="px-4 py-1 text-sm font-bold text-gray-900">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-1 text-gray-600 hover:bg-gray-200 font-bold transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Pestaña Ficha Técnica */}
            {activeTab === 'details' && (
              <div className="space-y-4 py-2 text-sm text-gray-600">
                <div className="bg-gray-50 p-4 rounded-xl space-y-2 border border-gray-100">
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="font-bold text-gray-500">Descripción:</span>
                    <span className="text-gray-900 font-medium text-right max-w-[200px] truncate">
                      {productDetail?.description || "Sin descripción"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="font-bold text-gray-500">Precio Base:</span>
                    <span className="text-gray-900 font-medium">${productDetail?.base_price} MXN</span>
                  </div>
                  <div className="flex justify-between pb-1">
                    <span className="font-bold text-gray-500">Categorías:</span>
                    <span className="text-gray-900 font-medium">
                      {productDetail?.categories?.map(c => c.name).join(', ') || 'General'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Botones de Acción */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition-all text-sm"
          >
            Cancelar
          </button>
          
          {!loading && activeTab === 'variants' && (
            <button
              onClick={handleAdd}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-orange-600/20 transition-all text-sm"
            >
              Confirmar al Carrito
            </button>
          )}
        </div>

      </div>
    </div>
  );
}