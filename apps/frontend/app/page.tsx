import React from 'react';
import Link from 'next/link';
import { ShoppingCart, Search, Zap, TrendingUp, Truck, ShieldCheck, ArrowRight } from 'lucide-react';
import { getFeaturedProducts } from '@/lib/catalog';
import { ProductCard } from '@/components/catalog/productCard';
import { HeroMotion } from '@/components/atoms/hero-motion';
import { ShippingCoverageMap } from '@/components/atoms/shipping-coverage-map';

export default async function HomePage() {
  const products = await getFeaturedProducts();

  return (
    <div className="min-h-screen bg-background">
      <main>
        {/* ACTO I: HERO */}
        <HeroMotion />

        {/* SECCIÓN 2A: MARCA MEXICANA cambiado */}
        <section className="py-24 bg-[hsl(var(--brand-secondary))] text-white overflow-hidden border-y-4 border-black relative">
          {/* Textura de ruido de fondo para Storytelling Sensorial [1, 4] */}
          <div className="absolute inset-0 opacity-5 z-0 pointer-events-none" 
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")` }} 
          />

          <div className="container-mobile mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-16 items-center relative z-10">
            <div className="space-y-8">
              {/* Badge Brutalista: Reconocimiento inmediato [1, 5] */}
              <span className="inline-flex items-center gap-3 px-4 py-2 bg-[hsl(var(--brand-primary))] text-white text-[10px] font-black uppercase tracking-[0.3em] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <span className="w-8 h-[2px] bg-white animate-pulse" />
                Patria & Estilo
              </span>

              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9] italic">
                Ingeniería textil <br /> 
                <span className="text-[hsl(var(--brand-primary))] underline decoration-8 decoration-black underline-offset-4">100% Mexicana</span>
              </h2>

              <p className="text-gray-300 text-lg md:text-xl leading-tight font-bold border-l-4 border-[hsl(var(--brand-primary))] pl-6 max-w-md">
                No solo cortamos tela; construimos el activo más valioso de tu armario. Cada puntada es una declaración de soberanía y calidad local.
              </p>

              {/* Etiquetas Brutalistas (0 radius) - Fricción Zero en identificación [1, 6] */}
              <div className="flex flex-wrap gap-4 pt-4">
                {['Diseño nacional', 'Manufactura local', 'Manos mexicanas'].map((tag) => (
                  <span key={tag} className="px-5 py-2 bg-white text-black text-xs font-black uppercase tracking-widest border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-default">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative aspect-square md:aspect-[4/5] group">
              {/* Imagen con Sombra Sólida Offset (Soft Brutalism) [2, 6] */}
              <div className="w-full h-full border-4 border-black bg-gray-800 relative z-10 overflow-hidden">
                <img
                  src="/marca-mexicana.webp"
                  alt="Manos mexicanas confeccionando ropa Capital"
                  className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                />
                {/* Identidad Cromática Industrial */}
                <div className="absolute bottom-0 left-0 right-0 h-3 flex border-t-2 border-black">
                  <div className="flex-1 bg-[#006341]" />
                  <div className="flex-1 bg-white" />
                  <div className="flex-1 bg-[#CE1126]" />
                </div>
              </div>
              
              {/* Efecto de capas brutalistas [2, 7] */}
              <div className="absolute inset-0 bg-[hsl(var(--brand-primary))] translate-x-6 translate-y-6 -z-0 border-2 border-black" />
            </div>
          </div>
        </section>

        {/* SECCIÓN 2B: LOGÍSTICA KINETIKA (ENVÍOS) */}
        <section className="py-24 bg-white overflow-hidden border-y-4 border-black relative">
          {/* Textura de ruido de fondo para Storytelling Sensorial */}
          <div className="absolute inset-0 opacity-[0.03] z-0 pointer-events-none" 
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")` }} 
          />

          <div className="container-mobile mx-auto px-6 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              
              <div className="space-y-8">
                {/* Badge Brutalista de Urgencia/Beneficio */}
                <span className="inline-flex items-center gap-3 px-4 py-2 bg-black text-white text-[10px] font-black uppercase tracking-[0.3em] shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] border border-white">
                  <Truck size={14} className="text-[hsl(var(--brand-primary))]" />
                  Logística Prioritaria
                </span>

                <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9] italic text-black">
                  Cero fricción. <br />
                  <span className="text-[hsl(var(--brand-primary))] underline decoration-8 decoration-black underline-offset-4">Envío Gratis.</span>
                </h2>

                <p className="text-black/70 text-lg md:text-xl leading-tight font-bold border-l-4 border-[hsl(var(--brand-primary))] pl-6 max-w-md">
                  En compras mayores a <span className="bg-black text-white px-1 font-black">$250 MXN</span>, nosotros asumimos el costo del despliegue en zonas estratégicas de la capital.
                </p>

                {/* Zonas de Cobertura (Chunking de Miller) [4, 5] */}
                <div className="grid grid-cols-1 gap-4 pt-4">
                  {[
                    { zone: 'Centro Histórico', detail: 'Radio de 5km desde Bellas Artes' },
                    { zone: 'Eje Norte-Sur', detail: 'Corredor Metrobús Misterios y alrededores' }
                  ].map((item) => (
                    <div key={item.zone} className="p-5 bg-[hsl(var(--bg-base))] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">
                      <h4 className="font-black uppercase text-sm tracking-widest text-[hsl(var(--brand-primary))]">{item.zone}</h4>
                      <p className="text-xs font-bold text-black/60 uppercase">{item.detail}</p>
                    </div>
                  ))}
                </div>

                <p className="text-[9px] font-black text-black/40 uppercase tracking-widest italic pt-2">
                  * Confirmamos cobertura exacta vía WhatsApp (Zernio API) en tiempo real.
                </p>
              </div>

              {/* Mapa con Tratamiento Brutalista [3] */}
              <div className="relative group">
                <div className="w-full border-4 border-black bg-[hsl(var(--bg-base))] relative z-10 overflow-hidden shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] group-hover:translate-x-2 group-hover:translate-y-2 group-hover:shadow-none transition-all duration-300">
                  <div className="aspect-square md:aspect-video grayscale contrast-125 brightness-90 group-hover:grayscale-0 transition-all duration-700">
                    <ShippingCoverageMap />
                  </div>
                  {/* Overlay de Identidad */}
                  <div className="absolute top-4 right-4 px-3 py-1 bg-[hsl(var(--brand-primary))] border-2 border-black font-black text-[10px] text-white uppercase tracking-tighter">
                    Mapa de Operaciones CDMX
                  </div>
                </div>
                {/* Capa decorativa brutalista */}
                <div className="absolute inset-0 bg-black translate-x-4 translate-y-4 -z-0" />
              </div>

            </div>
          </div>
        </section>

        {/* ACCESO RÁPIDO A CATEGORÍAS: Ingeniería de Navegación [Jakob's Law] */}
        <section className="py-20 bg-[hsl(var(--bg-base))] overflow-hidden border-y-4 border-black relative">
          {/* Textura de ruido industrial para Storytelling Sensorial */}
          <div className="absolute inset-0 opacity-[0.03] z-0 pointer-events-none" 
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")` }} 
          />

          <div className="container-mobile mx-auto px-6 relative z-10">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[hsl(var(--brand-primary))]">
                  Filtros de Alto Rendimiento
                </span>
                <h3 className="text-4xl md:text-5xl font-black italic tracking-tighter uppercase text-black">
                  Sectores <span className="text-white bg-black px-2 not-italic">Kinetika</span>
                </h3>
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-black/40 max-w-[200px] leading-tight">
                Explora por categoría técnica y optimiza tu equipo.
              </p>
            </header>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'Caballeros', slug: 'caballeros' },
                { label: 'Damas', slug: 'damas' },
                { label: 'Jerseys', slug: 'jerseys-deportivos' }
              ].map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/catalogo?category_slug=${cat.slug}`}
                  className="group relative"
                >
                  <div className="p-8 bg-white border-2 border-black text-center transition-all duration-150 
                                shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] 
                                group-hover:translate-x-[2px] group-hover:translate-y-[2px] group-hover:shadow-none
                                flex flex-col items-center justify-center gap-2">
                    <span className="text-sm font-black uppercase tracking-tighter group-hover:text-[hsl(var(--brand-primary))] transition-colors">
                      {cat.label}
                    </span>
                    <div className="w-6 h-[2px] bg-black/10 group-hover:w-full group-hover:bg-[hsl(var(--brand-primary))] transition-all" />
                  </div>
                </Link>
              ))}

              {/* CTA PRINCIPAL: Neuromarketing (Urgencia & Contraste) */}
              <Link href="/catalogo" className="group relative">
                <div className="p-8 bg-[hsl(var(--brand-primary))] border-2 border-black text-center transition-all duration-150 
                              shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] 
                              group-hover:translate-x-[3px] group-hover:translate-y-[3px] group-hover:shadow-none
                              flex items-center justify-center">
                  <span className="text-sm font-black uppercase tracking-[0.15em] text-white italic">
                    Ver Todo
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* ACTO II: LA ALQUIMIA (GRID DE PRODUCTOS) [Rigor Ingenieril] */}
        <section className="pb-32 container-mobile mx-auto px-6 space-y-16 relative">
          {/* Encabezado con Autoridad Visual (Neuromarketing: Prueba Social) */}
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-4 border-black pb-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-black text-white text-[10px] font-black uppercase tracking-[0.3em]">
                <TrendingUp size={14} className="text-[hsl(var(--brand-primary))]" />
                Algoritmo Kinetika v1.0
              </div>
              <h3 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase leading-none text-black">
                Lo más <span className="text-[hsl(var(--brand-primary))]">buscado</span>
              </h3>
              <p className="text-black/50 text-sm font-bold uppercase tracking-widest max-w-md leading-tight">
                Equipo técnico validado por la comunidad <span className="text-black underline decoration-2 underline-offset-4">Kinetika Global</span>.
              </p>
            </div>
            
            {/* Filtro Brutalista: Fricción Zero */}
            <button className="btn-primary !h-12 !px-6 !text-xs !shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:skew-x-[-10deg]">
              Filtrar Catálogo
            </button>
          </header>

          {products.length === 0 ? (
            /* Estado Vacío Brutalista (Heurística #9: Prevención de Errores) */
            <div className="relative group max-w-2xl mx-auto">
              <div className="text-center py-20 bg-white border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] relative z-10">
                <div className="mb-6 flex justify-center text-black/20">
                  <Zap size={64} strokeWidth={3} />
                </div>
                <h4 className="text-2xl font-black uppercase italic tracking-tighter text-black mb-2">
                  Inventario en Retorno
                </h4>
                <p className="text-xs font-bold text-black/40 uppercase tracking-widest px-8">
                  El siguiente drop está siendo procesado en los laboratorios de CDMX. 
                  Vuelve en 400ms.
                </p>
              </div>
              <div className="absolute inset-0 bg-[hsl(var(--brand-primary))] translate-x-3 translate-y-3 -z-0 border-2 border-black" />
            </div>
          ) : (
            /* Grid de Alta Conversión (LCP < 2.5s) */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
              {products.map((product) => (
                <div key={product.id} className="group">
                  {/* El ProductCard debe heredar el estilo de pedestal brutalista definido en globals.css */}
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}