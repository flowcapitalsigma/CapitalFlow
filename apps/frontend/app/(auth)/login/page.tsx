"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/atoms/button';
import { Input } from '@/components/atoms/input';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

      // OAuth2PasswordRequestForm requiere x-www-form-urlencoded
      const formData = new URLSearchParams();
      formData.append('username', email); // El endpoint espera el email en username
      formData.append('password', password);

      const res = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Correo o contraseña incorrectos.');
      }

      const data = await res.json();
      
      // Guardamos el JWT access_token en el navegador
      localStorage.setItem('token', data.access_token);

      // Redirigimos a la página de cuenta
      router.push('/cuenta');
    } catch (err: any) {
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white p-8 rounded-[var(--radius-l)] border border-gray-100 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-black text-[hsl(var(--brand-secondary))]">Iniciar Sesión</h1>
          <p className="text-xs text-gray-500">Accede a tu cuenta de Capital</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-md font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Correo electrónico"
            type="email"
            placeholder="correo@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="primary" fullWidth disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Entrar'}
          </Button>
        </form>

        <p className="text-center text-xs text-gray-500">
          ¿No tienes una cuenta?{' '}
          <Link href="/registro" className="text-[hsl(var(--brand-primary))] font-bold hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </div>
    </main>
  );
}