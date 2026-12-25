'use client'

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowUpRight, Truck, MessageCircle } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t-4 border-black pt-20 pb-8 px-6 overflow-hidden">
      <div className="container-mobile mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          
          {/* 1. BRAND STORY: Narrativa Cinematográfica [6, 11] */}
          <div className="md:col-span-2 space-y-6">
            <h3 className="text-5xl font-black italic tracking-tighter uppercase text-black">
              Capital <span className="text-[hsl(var(--brand-primary))]">Online</span>
            </h3>
            <p className="text-lg text-black/70 leading-tight font-bold max-w-md border-l-4 border-[hsl(var(--brand-primary))] pl-6">
              "No es ropa, es <span className="bg-black text-white px-1 italic">moneda social</span>. Diseñamos para la generación que no pide permiso, entregamos en tu puerta y aceptamos efectivo en CDMX." [11]
            </p>
            <div className="flex gap-4">
              <a href="#" className="btn-primary !h-12 !px-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <ArrowUpRight size={20} />
              </a>
              <a href="#" className="btn-primary !h-12 !px-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] !bg-white !text-black">
                <MessageCircle size={20} />
              </a>
            </div>
          </div>

          {/* 2. EXPLORE: Miller's Law (Chunking) [9, 11] */}
          <div className="space-y-6">
            <h4 className="text-xs font-black uppercase tracking-[0.3em] text-black/40">Navegación</h4>
            <nav className="flex flex-col gap-4 text-sm font-black uppercase">
              <Link href="/catalogo" className="hover:translate-x-2 transition-transform flex items-center gap-2">
                Catálogo Completo <ArrowUpRight size={14} className="text-[hsl(var(--brand-primary))]" />
              </Link>
              <Link href="/nosotros" className="hover:translate-x-2 transition-transform">Nuestra Alquimia</Link>
              <Link href="/referidos" className="hover:translate-x-2 transition-transform">Invita y Gana $</Link>
              <Link href="/contacto" className="hover:translate-x-2 transition-transform">Soporte Técnico</Link>
            </nav>
          </div>

          {/* 3. TRUST & LOGISTICS: Credibilidad B2C [ PRD 5.2.1, 952] */}
          <div className="space-y-6">
            <h4 className="text-xs font-black uppercase tracking-[0.3em] text-black/40">Infraestructura</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-white">
                <Truck className="text-[hsl(var(--brand-primary))] shrink-0" size={20} />
                <p className="text-[10px] font-black uppercase leading-none">
                  Contraentrega CDMX <br /> <span className="text-black/40 text-[9px]">Paga al Recibir</span>
                </p>
              </div>
              <div className="flex items-start gap-4 p-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-white">
                <ShieldCheck className="text-[hsl(var(--brand-primary))] shrink-0" size={20} />
                <p className="text-[10px] font-black uppercase leading-none">
                  Stripe Encrypt <br /> <span className="text-black/40 text-[9px]">Pagos 100% Seguros</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4. NEWSLETTER: Reciprocidad [1, 12] */}
        <div className="border-t-4 border-black pt-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-2">
            <h5 className="text-2xl font-black uppercase italic tracking-tighter">Únete al Drop.</h5>
            <p className="text-xs font-bold text-black/50 uppercase tracking-widest">Recibe 10% OFF y sé el primero en ver los nuevos drops virales. [12]</p>
          </div>
          <form className="flex">
            <input 
              type="email" 
              placeholder="TU@EMAIL.COM" 
              className="grow h-14 border-2 border-black px-6 font-black text-sm uppercase focus:outline-none focus:bg-gray-50 transition-colors"
            />
            <button className="btn-primary !min-h-[56px] !shadow-none border-l-0 translate-x-[-2px]">
              GO
            </button>
          </form>
        </div>

        {/* CIERRE LEGAL Y SOCIAL PROOF [12] */}
        <div className="mt-16 pt-8 border-t border-black/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[9px] font-black text-black/30 uppercase tracking-[0.4em]">
            © {currentYear} CAPITAL ONLINE STORE — Powered by Zernio & Stripe [12]
          </p>
          <div className="flex items-center gap-8 grayscale contrast-125 opacity-30">
             <img src="/stripe-v4.svg" alt="Stripe" className="h-5" />
             <img src="/zernio-logo.svg" alt="Zernio" className="h-5" />
          </div>
        </div>
      </div>
    </footer>
  );
}