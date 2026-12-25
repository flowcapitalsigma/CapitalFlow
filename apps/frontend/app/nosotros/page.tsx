// app/nosotros/page.tsx
import React from 'react';
import Link from 'next/link';
import { Zap, ShieldCheck, Truck, ArrowRight, HeartHandshake, Globe } from 'lucide-react';
import { Button } from '@/components/atoms/button';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[hsl(var(--bg-base))] text-black">
      <main className="pt-24 pb-32">
        <div className="max-w-6xl mx-auto px-6 space-y-24">
          
          {/* SECCIÓN 1: HERO / MANIFIESTO */}
          <section className="space-y-8 border-b-4 border-black pb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(var(--brand-primary))] text-white text-[10px] font-black uppercase tracking-[0.3em] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <Zap size={14} fill="currentColor" />
              Manifiesto Kinetika
            </span>

            <h1 className="text-5xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.9]">
              Hecho en México. <br />
              <span className="text-[hsl(var(--brand-primary))] underline decoration-8 decoration-black underline-offset-4">
                Para todas las generaciones.
              </span>
            </h1>

            <p className="text-xl md:text-2xl font-bold uppercase tracking-tight text-black/80 max-w-3xl border-l-4 border-black pl-6">
              En Kinetika no entendemos la ropa deportiva como un simple uniforme, sino como el motor de movilidad de nuestra gente. Desde el barrio hasta la alta competencia.
            </p>
          </section>

          {/* SECCIÓN 2: HISTORIA / IDENTIDAD */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl md:text-5xl font-black italic uppercase tracking-tighter">
                Ingeniería textil <br />
                <span className="bg-black text-white px-2 not-italic">con identidad</span>
              </h2>
              <p className="text-sm font-bold uppercase tracking-wide text-black/70 leading-relaxed">
                Nacimos con una misión clara: romper con la idea de que la ropa deportiva de alto rendimiento debe ser inaccesible o importada. Diseñamos, cortamos y confeccionamos cada prenda en territorio mexicano, impulsando la economía local y generando empleos dignos para manos artesanas e industriales de la CDMX.
              </p>
              <p className="text-sm font-bold uppercase tracking-wide text-black/70 leading-relaxed">
                Creemos firmemente que el deporte y el estilo urbano pertenecen a **todos**: desde los más pequeños que dan sus primeros pasos en la cancha, hasta los veteranos que llevan décadas entrenando con pasión.
              </p>
            </div>

            <div className="relative group">
              <div className="w-full aspect-square border-4 border-black bg-white p-6 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-center items-center text-center space-y-4 relative z-10">
                <div className="w-16 h-16 bg-[hsl(var(--brand-primary))] border-2 border-black flex items-center justify-center text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <Globe size={32} strokeWidth={2.5} />
                </div>
                <h3 className="text-2xl font-black italic uppercase tracking-tighter">Orgullo Local</h3>
                <p className="text-xs font-bold uppercase tracking-widest text-black/60">
                  Materiales de resistencia superior probados bajo las exigencias del clima y asfalto mexicano.
                </p>
              </div>
              <div className="absolute inset-0 bg-black translate-x-4 translate-y-4 -z-0" />
            </div>
          </section>

          {/* SECCIÓN 3: PILARES DE LA MARCA (CHUNKING) */}
          <section className="space-y-12">
            <header className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[hsl(var(--brand-primary))]">
                Nuestros Valores
              </span>
              <h2 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter">
                ¿Qué nos <span className="underline decoration-4 decoration-[hsl(var(--brand-primary))]">impulsa</span>?
              </h2>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              <div className="bg-white border-4 border-black p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
                <div className="w-12 h-12 bg-black text-white border-2 border-black flex items-center justify-center">
                  <HeartHandshake size={24} />
                </div>
                <h3 className="text-xl font-black italic uppercase tracking-tight">Para Toda La Familia</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-black/70 leading-relaxed">
                  Contamos con cortes y tallas adaptados para todas las edades y complexiones. El movimiento no tiene edad ni género.
                </p>
              </div>

              <div className="bg-white border-4 border-black p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
                <div className="w-12 h-12 bg-[hsl(var(--brand-primary))] text-white border-2 border-black flex items-center justify-center">
                  <ShieldCheck size={24} />
                </div>
                <h3 className="text-xl font-black italic uppercase tracking-tight">Calidad Inquebrantable</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-black/70 leading-relaxed">
                  Telas transpirables, costuras reforzadas y tecnología anti-desgaste diseñadas para soportar entrenamientos extremos.
                </p>
              </div>

              <div className="bg-white border-4 border-black p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
                <div className="w-12 h-12 bg-black text-white border-2 border-black flex items-center justify-center">
                  <Truck size={24} />
                </div>
                <h3 className="text-xl font-black italic uppercase tracking-tight">Logística Cercana</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-black/70 leading-relaxed">
                  Despachos eficientes y directos desde nuestros centros de operaciones locales para asegurar entregas rápidas y seguras.
                </p>
              </div>

            </div>
          </section>

          {/* SECCIÓN 4: CTA FINAL */}
          <section className="bg-[hsl(var(--brand-secondary))] text-white border-4 border-black p-10 md:p-16 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] text-center space-y-6 relative overflow-hidden">
            <div className="space-y-4 relative z-10 max-w-2xl mx-auto">
              <h2 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter leading-none">
                Únete al movimiento <span className="text-[hsl(var(--brand-primary))]">Kinetika</span>
              </h2>
              <p className="text-xs md:text-sm font-bold uppercase tracking-widest text-gray-300">
                Equipa tu armario con la verdadera esencia del diseño nacional. Explora nuestro catálogo y descubre tu próximo outfit de alto rendimiento.
              </p>
              <div className="pt-4 flex flex-wrap justify-center gap-4">
                <Link href="/catalogo">
                  <Button variant="primary" className="h-14! px-8! text-xs! font-black uppercase! tracking-widest! shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
                    Ver Catálogo de Drops
                  </Button>
                </Link>
              </div>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}