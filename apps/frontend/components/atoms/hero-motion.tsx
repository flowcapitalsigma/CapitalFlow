'use client'

import { motion } from "framer-motion";
import { ArrowRight, Zap } from "lucide-react";

export function HeroMotion() {
  return (
    <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 overflow-hidden border-b-4 border-black bg-white">
      {/* Elementos Brutalistas de Fondo (Inspiración Kinetika) [2, 7] */}
      <div className="absolute top-10 left-10 w-32 h-32 border-4 border-red-500 opacity-20 -rotate-12" />
      <div className="absolute bottom-20 right-10 w-64 h-64 bg-blue-500/10 -z-0" />

      <div className="container-mobile mx-auto relative z-10 text-center">
        {/* Badge de Reciprocidad: Incentivo Inmediato [1, 15] */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1 bg-black text-white text-[10px] font-black uppercase tracking-[0.3em] mb-8"
        >
          <Zap size={14} className="text-yellow-400" fill="currentColor" /> 
          Drop Limitado: 10% OFF en tu primer outfit
        </motion.div>

        {/* Tipografía Gigante Brutalista para silenciar distracciones [1, 16] */}
        <motion.h1 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100 }}
          className="text-6xl md:text-[12rem] font-black leading-[0.85] tracking-tighter text-black uppercase"
        >
          Kinetika <br />
          <span className="text-[hsl(var(--brand-primary))] italic">Sport</span>
        </motion.h1>

        {/* Disparador de Prueba Social y Valor [1, 17] */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-lg md:text-2xl font-bold max-w-xl mx-auto border-l-4 border-red-500 pl-6 text-left"
        >
          No vendemos ropa, vendemos <span className="underline decoration-4 decoration-blue-500">moneda social</span>. Únete a los +10,000 que ya visten el cambio.
        </motion.p>

        {/* CTA Principal: Fricción Zero hacia el catálogo [1, 18] */}
        <div className="mt-12 flex flex-col sm:flex-row gap-6 justify-center">
          <motion.button 
            onClick={() => window.location.href = '/catalogo'}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary !h-20 !px-12 text-xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
            
          >
            Ver Colección Drop 01 <ArrowRight className="ml-3" size={28} />
          </motion.button>
        </div>
      </div>
    </section>
  );
}