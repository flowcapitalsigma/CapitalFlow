// app/cuenta/referidos/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Users, Copy, Check, Share2, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/atoms/button';

interface ReferralStats {
  referralCode: string;
  friendsReferred: number;
  creditsEarned: number;
  pendingDiscount: string;
}

export default function ReferralsPage() {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [stats, setStats] = useState<ReferralStats>({
    friendsReferred: 0,
    creditsEarned: 0,
    referralCode: '',
    pendingDiscount: '15%'
  });

  useEffect(() => {
    async function fetchReferralData() {
      try {
        setLoading(true);
        
        // CORRECCIÓN: Usamos 'token' en lugar de 'access_token' para coincidir con el Login
        const token = localStorage.getItem('token');
        
        if (!token) {
          throw new Error('No se encontró una sesión activa. Por favor, inicia sesión.');
        }

        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const res = await fetch(`${API_URL}/promotions/referral-stats`, {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          credentials: 'include'
        });

        if (!res.ok) {
          throw new Error('No se pudieron obtener las estadísticas de referidos.');
        }

        const data = await res.json();
        setStats({
          referralCode: data.referral_code || 'SIN-CODIGO',
          friendsReferred: data.friends_referred || 0,
          creditsEarned: data.credits_earned || 0,
          pendingDiscount: '15%'
        });
      } catch (err: any) {
        setError(err.message || 'Error de conexión');
      } finally {
        setLoading(false);
      }
    }

    fetchReferralData();
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://kinetika.mx/catalogo?ref=${stats.referralCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[hsl(var(--bg-base))] flex items-center justify-center">
        <div className="flex items-center gap-3 font-black uppercase tracking-widest text-black">
          <Loader2 className="animate-spin text-[hsl(var(--brand-primary))]" size={24} />
          <span>Sincronizando con laboratorios Kinetika...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[hsl(var(--bg-base))] flex items-center justify-center p-6">
        <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center space-y-4 max-w-md">
          <AlertCircle className="mx-auto text-[hsl(var(--brand-primary))]" size={40} />
          <h3 className="text-xl font-black uppercase tracking-tight">Acceso Restringido</h3>
          <p className="text-xs font-bold uppercase tracking-wider text-black/60">{error}</p>
          <a href="/login" className="inline-block px-6 py-3 bg-black text-white text-xs font-black uppercase tracking-widest border-2 border-black">
            Iniciar Sesión
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--bg-base))] text-black py-12 px-6">
      <div className="max-w-4xl mx-auto space-y-16">
        
        {/* ENCABEZADO / HERO DE REFERIDOS */}
        <header className="space-y-6 border-b-4 border-black pb-12">
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(var(--brand-primary))] text-white text-[10px] font-black uppercase tracking-[0.3em] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <Users size={14} strokeWidth={2.5} />
            Loop Viral / Kinetika Global
          </span>

          <h1 className="text-4xl md:text-7xl font-black italic tracking-tighter uppercase leading-[0.9]">
            Invita a la banda. <br />
            <span className="text-[hsl(var(--brand-primary))] underline decoration-8 decoration-black underline-offset-4">
              Gana rendimiento.
            </span>
          </h1>

          <p className="text-base md:text-xl font-bold uppercase tracking-tight text-black/80 max-w-2xl border-l-4 border-black pl-6">
            Comparte tu código único con otros atletas y entusiastas del streetwear. Ellos obtienen descuento en su primer drop y tú acumulas crédito real extraído de la base de datos.
          </p>
        </header>

        {/* SECCIÓN DE ACCIÓN: TU LINK / CÓDIGO */}
        <section className="bg-white border-4 border-black p-8 md:p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] space-y-8 relative">
          <div className="absolute -top-4 right-6 px-4 py-1 bg-black text-white font-black text-xs uppercase tracking-widest border-2 border-black">
            Tu Llave de Acceso
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-black italic uppercase tracking-tight">Tu Enlace Personalizado</h3>
            <p className="text-xs font-bold uppercase tracking-wider text-black/60">
              Copia el enlace o compártelo directo por WhatsApp.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-stretch">
            <div className="flex-1 bg-[hsl(var(--bg-base))] border-2 border-black px-6 py-4 flex items-center justify-between font-mono font-bold text-sm tracking-widest overflow-x-auto">
              <span>https://kinetika.mx/catalogo?ref={stats.referralCode}</span>
            </div>
            <button
              onClick={handleCopy}
              className="bg-[hsl(var(--brand-primary))] text-white px-8 py-4 border-2 border-black font-black uppercase tracking-widest text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? '¡Copiado al Portapapeles!' : 'Copiar Enlace'}
            </button>
          </div>

          <div className="pt-2 flex flex-wrap gap-4">
            <a 
              href={`https://api.whatsapp.com/send?text=Equípate%20con%20ropa%20100%25%20mexicana%20en%20Kinetika.%20Usa%20mi%20código%20para%20obtener%20descuento:%20${stats.referralCode}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-black text-white text-xs font-black uppercase tracking-widest border-2 border-black shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] hover:translate-x-1 hover:translate-y-1 transition-all inline-flex items-center gap-2"
            >
              <Share2 size={14} className="text-[hsl(var(--brand-primary))]" />
              Compartir vía WhatsApp
            </a>
          </div>
        </section>

        {/* MÉTRICAS / ESTADÍSTICAS REALES DE LA BD */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-black/50">Amigos Equipados</span>
            <div className="text-4xl font-black italic tracking-tighter text-[hsl(var(--brand-primary))]">
              {stats.friendsReferred}
            </div>
            <p className="text-xs font-bold uppercase tracking-wide text-black/70">Órdenes completadas vinculadas a tu código</p>
          </div>

          <div className="bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-black/50">Créditos Acumulados</span>
            <div className="text-4xl font-black italic tracking-tighter text-black">
              ${stats.creditsEarned} <span className="text-xs">MXN</span>
            </div>
            <p className="text-xs font-bold uppercase tracking-wide text-black/70">Calculados directo de la tabla de referidos</p>
          </div>

          <div className="bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-black/50">Nivel de Influencia</span>
            <div className="text-4xl font-black italic tracking-tighter text-[hsl(var(--brand-primary))]">
              {stats.friendsReferred > 5 ? 'Tier 2' : 'Tier 1'}
            </div>
            <p className="text-xs font-bold uppercase tracking-wide text-black/70">Beneficio activo: Envío prioritario CDMX</p>
          </div>
        </section>

        {/* CÓMO FUNCIONA (CHUNKING) */}
        <section className="space-y-8 bg-[hsl(var(--brand-secondary))] text-white border-4 border-black p-8 md:p-12 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
          <h2 className="text-3xl md:text-4xl font-black italic uppercase tracking-tighter">
            ¿Cómo opera el <span className="text-[hsl(var(--brand-primary))]">sistema</span>?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-[hsl(var(--brand-primary))] border-2 border-black flex items-center justify-center font-black text-white">
                1
              </div>
              <h4 className="font-black uppercase tracking-wide text-sm">Comparte el Link</h4>
              <p className="text-xs font-bold text-gray-300 uppercase leading-relaxed">
                Envía tu enlace personalizado incrustado con tu código único de la tabla <code className="text-white">users</code>.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-10 h-10 bg-white text-black border-2 border-black flex items-center justify-center font-black">
                2
              </div>
              <h4 className="font-black uppercase tracking-wide text-sm">Tu amigo compra</h4>
              <p className="text-xs font-bold text-gray-300 uppercase leading-relaxed">
                El sistema valida el código en el checkout y registra la relación en la tabla <code className="text-white">referrals</code>.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-10 h-10 bg-[hsl(var(--brand-primary))] border-2 border-black flex items-center justify-center font-black text-white">
                3
              </div>
              <h4 className="font-black uppercase tracking-wide text-sm">Recibe tu recompensa</h4>
              <p className="text-xs font-bold text-gray-300 uppercase leading-relaxed">
                Cuando la orden cambia a pagada, los créditos se reflejan automáticamente en tu balance general.
              </p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}