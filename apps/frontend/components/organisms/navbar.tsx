// components/navbar.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Search, Menu, X, Zap, User, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetcher } from '@/lib/fetcher';
import { getOrCreateSessionId } from '@/lib/sessions';
import { CartResponse } from '@/types/cart/cart';

export function Navbar() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [itemCount, setItemCount] = useState(0);
  
  // Estado para la sesión del usuario
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');

  // 1. Cargar el carrito y verificar sesión al montar y al cambiar de ruta
  useEffect(() => {
    const checkAuthAndCart = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        setIsLoggedIn(true);
        try {
          const API_URL = process.env.NEXT_PUBLIC_API_URL;
          const res = await fetch(`${API_URL}/users/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const userData = await res.json();
            setUserName(userData?.full_name?.split(' ')[0] || 'Atleta');
          } else {
            // Token expirado o inválido
            localStorage.removeItem("token");
            setIsLoggedIn(false);
          }
        } catch (err) {
          setIsLoggedIn(false);
        }
      } else {
        setIsLoggedIn(false);
      }

      // Fetch del carrito
      try {
        const sessionId = getOrCreateSessionId();
        const cart = await fetcher<CartResponse>('/cart', {
          method: 'GET',
          headers: {
            "Content-Type": "application/json",
            ...(sessionId ? { "X-Session-ID": sessionId } : {}),
          },
        });
        
        if (cart && cart.cart_items) {
          const total = cart.cart_items.reduce((acc, item) => acc + (item.quantity || 0), 0);
          setItemCount(total);
        }
      } catch (error) {
        setItemCount(0);
      }
    };

    checkAuthAndCart();

    // Escuchar eventos personalizados si el usuario se loguea o actualiza el carrito
    const handleCartUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ count: number }>;
      if (customEvent.detail && typeof customEvent.detail.count === 'number') {
        setItemCount(customEvent.detail.count);
      }
    };

    window.addEventListener('cart-updated', handleCartUpdated as EventListener);
    return () => {
      window.removeEventListener('cart-updated', handleCartUpdated as EventListener);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    router.push("/login");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/catalogo?q=${encodeURIComponent(searchQuery)}`);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b-4 border-[hsl(var(--brand-secondary))] bg-white">
      {/* BANNER DE REIPROCIDAD Y URGENCIA */}
      <div className="bg-[hsl(var(--brand-primary))] text-white py-2 border-b-2 border-black overflow-hidden flex justify-center">
        <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] animate-pulse">
          ⚡ DROP 01: 10% OFF EN TU PRIMER OUTFIT CON EL CÓDIGO: KINETIKA10
        </p>
      </div>

      <nav className="h-20 px-6 flex items-center justify-between bg-[hsl(var(--surface))] relative">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="touch-target border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] bg-white md:hidden active:shadow-none translate-y-[-2px] active:translate-y-[0px] transition-all flex items-center justify-center"
            aria-label="Abrir menú"
          >
            {isOpen ? <X size={24} strokeWidth={3} /> : <Menu size={24} strokeWidth={3} />}
          </button>
          
          <Link href="/">
            <h1 className="text-3xl font-black italic tracking-tighter text-black uppercase decoration-[hsl(var(--brand-primary))] underline decoration-4 underline-offset-4 hover:skew-x-[-10deg] transition-transform">
              Kinetika
            </h1>
          </Link>
        </div>

        {/* NAVEGACIÓN DESKTOP */}
        <div className="hidden md:flex gap-10 text-[12px] font-black uppercase tracking-widest text-black">
          <Link href="/catalogo" className="hover:text-[hsl(var(--brand-primary))] transition-all hover:translate-x-1">Drops</Link>
          <Link href="/nosotros" className="hover:text-[hsl(var(--brand-primary))] transition-all hover:translate-x-1">Alquimia</Link>
          <Link href="/cuenta/referidos" className="text-[hsl(var(--brand-primary))] flex items-center gap-2 group">
            <Zap size={14} fill="currentColor" className="group-hover:animate-bounce" /> 
            <span>Gana Crédito</span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {/* NAVBAR DINÁMICO: USUARIO LOGUEADO VS INVITADO */}
          {isLoggedIn ? (
            <div className="hidden sm:flex items-center gap-3">
              <Link 
                href="/account" 
                className="px-4 py-2 bg-[hsl(var(--bg-base))] border-2 border-black text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-black hover:text-white transition-all flex items-center gap-2"
              >
                <User size={16} />
                <span>{userName}</span>
              </Link>
              <button 
                onClick={handleLogout}
                title="Cerrar Sesión"
                className="p-2 bg-red-50 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-red-500 hover:text-white transition-all"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link href="/login" className="relative group">
              <div className="touch-target border-2 border-black bg-white shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-[hsl(var(--brand-primary))] hover:text-white hidden sm:flex transition-all items-center justify-center px-4 gap-2 text-xs font-black uppercase">
                <User size={18} strokeWidth={2.5} />
                <span>Entrar</span>
              </div>
            </Link>
          )}

          {/* BOTÓN DE BÚSQUEDA */}
          <button 
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className="touch-target hover:bg-black/5 flex transition-colors items-center justify-center border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] bg-white"
            aria-label="Buscar"
          >
            <Search size={20} strokeWidth={2.5} />
          </button>
          
          {/* CARRITO */}
          <Link href="/carrito" className="relative group">
            <div className="touch-target border-2 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] group-hover:bg-[hsl(var(--brand-primary))] group-hover:text-white transition-all active:shadow-none active:translate-x-[2px] active:translate-y-[2px] flex items-center justify-center">
              <ShoppingCart size={22} strokeWidth={2.5} />
              <span className="absolute -top-1 -right-1 w-6 h-6 bg-black text-white text-[10px] font-black flex items-center justify-center border-2 border-white rounded-none">
                {itemCount}
              </span>
            </div>
          </Link>
        </div>
      </nav>

      {/* BARRA DE BÚSQUEDA DESPLEGABLE */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-white border-b-4 border-black px-6 py-4 overflow-hidden"
          >
            <form onSubmit={handleSearchSubmit} className="max-w-4xl mx-auto flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Escribe lo que buscas (Ej. Playera oversized negra, jersey...)"
                  autoFocus
                  className="w-full pl-12 pr-4 py-3 bg-[hsl(var(--bg-base))] border-2 border-black font-bold uppercase text-xs tracking-wider focus:outline-none focus:ring-2 focus:ring-[hsl(var(--brand-primary))]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-black text-white font-black uppercase text-xs tracking-widest border-2 border-black shadow-[3px_3px_0px_0px_rgba(var(--brand-primary),1)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all"
              >
                Buscar
              </button>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="p-3 bg-white border-2 border-black text-black hover:bg-black/5"
              >
                <X size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE DRAWER DINÁMICO */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="fixed inset-0 top-[112px] bg-white z-40 p-6 flex flex-col gap-8 border-r-4 border-black"
          >
            <div className="flex flex-col gap-6 text-4xl font-black italic tracking-tighter uppercase">
              <Link href="/catalogo" onClick={() => setIsOpen(false)} className="hover:text-[hsl(var(--brand-primary))]">Catálogo</Link>
              <Link href="/nosotros" onClick={() => setIsOpen(false)} className="hover:text-[hsl(var(--brand-primary))]">Alquimia</Link>
              <Link href="/cuenta/referidos" onClick={() => setIsOpen(false)} className="text-[hsl(var(--brand-primary))]">Invita y Gana</Link>
              
              {isLoggedIn ? (
                <div className="flex flex-col gap-4 pt-4 border-t-2 border-black text-2xl">
                  <Link href="/account" onClick={() => setIsOpen(false)} className="text-black hover:text-[hsl(var(--brand-primary))]">Mi Cuenta ({userName})</Link>
                  <button onClick={() => { setIsOpen(false); handleLogout(); }} className="text-left text-red-600">Cerrar Sesión</button>
                </div>
              ) : (
                <Link href="/login" onClick={() => setIsOpen(false)} className="text-[hsl(var(--brand-primary))] pt-4 border-t-2 border-black">Iniciar Sesión</Link>
              )}
            </div>
            
            <div className="mt-auto pt-8 border-t-2 border-black">
              <p className="text-xs text-black/40 uppercase font-black tracking-widest italic">Base Operativa: CDMX</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}