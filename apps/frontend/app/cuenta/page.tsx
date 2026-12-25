'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, ShoppingBag, ArrowRight, Package, UserCheck, ShieldCheck } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { ProductCard } from "@/components/catalog/productCard";
import Link from "next/link";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [latestOrder, setLatestOrder] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAccountData = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        
        // 1. Fetch de datos del usuario
        const userRes = await fetch(`${API_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!userRes.ok) {
          throw new Error("Sesión inválida");
        }

        const userData = await userRes.json();
        setUser(userData);
        setLatestOrder(null); // Mock o llamada real a órdenes

        // 2. Fetch de productos para el catálogo rápido en la cuenta
        const prodRes = await fetch(`${API_URL}/catalog/products`);
        if (prodRes.ok) {
          const prodData = await prodRes.json();
          setProducts(Array.isArray(prodData) ? prodData.slice(0, 3) : (prodData?.items || []).slice(0, 3));
        }
      } catch (err) {
        localStorage.removeItem("token");
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchAccountData();
  }, [router]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/catalogo?q=${encodeURIComponent(searchQuery)}`);
  };

  if (loading) {
    return (
      <main className="bg-[hsl(var(--bg-base))] min-h-screen flex items-center justify-center">
        <p className="font-black italic uppercase text-lg text-black animate-pulse">Sincronizando perfil...</p>
      </main>
    );
  }

  return (
    <main className="bg-[hsl(var(--bg-base))] min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* HEADER DE BIENVENIDA LIMPIO (Sin redundancias) */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b-4 border-black pb-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-black text-white text-[10px] font-black uppercase tracking-[0.3em]">
              <UserCheck size={14} className="text-[hsl(var(--brand-primary))]" />
              Sesión Verificada
            </div>
            <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase text-black">
              Bienvenido, <span className="text-[hsl(var(--brand-primary))]">{user?.full_name?.split(' ')[0] || 'Atleta'}</span>
            </h1>
            <p className="text-xs font-bold uppercase tracking-widest text-black/60">
              {user?.email} • Panel de gestión y control de drops Kinetika.
            </p>
          </div>
        </header>

        {/* BARRA DE BÚSQUEDA RÁPIDA */}
        <section className="bg-white border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <form onSubmit={handleSearchSubmit} className="space-y-4">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-[hsl(var(--brand-primary))]">
                Búsqueda Rápida en Red
              </span>
              <h2 className="text-2xl font-black italic uppercase text-black">¿Qué equipamiento buscas hoy?</h2>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ej. Playera oversized negra, jersey deportivo..."
                  className="w-full pl-12 pr-4 py-4 bg-[hsl(var(--bg-base))] border-2 border-black font-bold uppercase text-xs tracking-wider focus:outline-none focus:ring-2 focus:ring-[hsl(var(--brand-primary))]"
                />
              </div>
              <button 
                type="submit"
                className="px-8 py-4 bg-black text-white font-black uppercase text-xs tracking-widest border-2 border-black shadow-[4px_4px_0px_0px_rgba(var(--brand-primary),1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
              >
                Buscar
              </button>
            </div>
          </form>
        </section>

        {/* GRID PRINCIPAL: PEDIDOS + DESTACADOS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* ÚLTIMO PEDIDO */}
          <section className="lg:col-span-1 bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b-2 border-black pb-3">
                <Package size={20} className="text-[hsl(var(--brand-primary))]" />
                <h2 className="text-xl font-black italic uppercase">Último Pedido</h2>
              </div>

              {latestOrder ? (
                <div className="space-y-2 bg-[hsl(var(--bg-base))] p-4 border-2 border-black">
                  <p className="text-xs font-bold">Pedido ID: {latestOrder.id}</p>
                  <p className="text-xs text-gray-500 uppercase">Estado: {latestOrder.status}</p>
                  <p className="text-sm font-black">${latestOrder.total} MXN</p>
                </div>
              ) : (
                <div className="py-6 text-center space-y-2 bg-[hsl(var(--bg-base))] border-2 border-dashed border-black/20 p-4">
                  <p className="text-xs text-black/50 font-bold uppercase italic">Sin despliegues de pedidos recientes en este ciclo.</p>
                </div>
              )}
            </div>

            <Link href="/catalogo">
              <Button variant="primary" className="w-full h-12! text-xs! font-black uppercase! tracking-widest!">
                Ver catálogo completo
              </Button>
            </Link>
          </section>

          {/* VISTA PREVIA DEL CATÁLOGO DISPONIBLE */}
          <section className="lg:col-span-2 bg-white border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-2 border-black pb-4">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-[hsl(var(--brand-primary))]" />
                <h2 className="text-xl font-black italic uppercase">Destacados para ti</h2>
              </div>
              <Link 
                href="/catalogo"
                className="text-xs font-black uppercase tracking-widest text-[hsl(var(--brand-primary))] hover:underline flex items-center gap-1"
              >
                <span>Explorar todo</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {products.length === 0 ? (
              <div className="py-12 text-center border-2 border-dashed border-black/20">
                <p className="text-xs font-bold uppercase text-black/50">Cargando inventario de tienda...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {products.map((product) => (
                  <div key={product.id} className="border-2 border-black p-2 bg-[hsl(var(--bg-base))]">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>

      </div>
    </main>
  );
}