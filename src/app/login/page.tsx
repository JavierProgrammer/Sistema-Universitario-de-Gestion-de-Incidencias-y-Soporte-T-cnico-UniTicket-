'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Headphones, Lock, Mail, AlertCircle, Eye, EyeOff, ShieldCheck, ArrowRight } from 'lucide-react';
import { MediTicketLogo } from '@/components/MediTicketLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Por favor completa todos los campos.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const res = await login(email, password);
    if (!res.success) {
      setErrorMsg(res.error || 'Credenciales inválidas.');
      setLoading(false);
    }
  };

  const handleQuickFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('123');
    setErrorMsg('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-6 px-4">
      <div className="max-w-md w-full space-y-6">
        {/* Cabecera / Logo MediTicket */}
        <div className="flex flex-col items-center justify-center space-y-3 text-center">
          <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-200/90">
            <MediTicketLogo theme="light" size="lg" />
          </div>
          <p className="text-xs text-slate-500 max-w-sm">
            Ingresa con tu cuenta institucional para gestionar o reportar incidencias tecnológicas del hospital
          </p>
        </div>

        {/* Tarjeta del Formulario */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-7 sm:p-8 space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Correo Electrónico Institucional
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@hospital.org"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-3 rounded-xl shadow-lg shadow-blue-500/20 transition disabled:opacity-50 cursor-pointer"
            >
              <span>{loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Enlace para ir al Registro */}
          <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            ¿Aún no tienes cuenta?{' '}
            <Link
              href="/registro"
              className="font-bold text-blue-600 hover:text-blue-700 underline"
            >
              Regístrate en tiempo real aquí
            </Link>
          </div>
        </div>

        {/* Accesos rapidos para probar cada rol en entorno local */}
        <div className="bg-slate-100/90 rounded-xl border border-slate-200 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Cuentas de Prueba para Demostración (Clave: 123)</span>
          </div>
          <p className="text-[11px] text-slate-500">
            Haz clic en cualquiera para auto-completar y probar los distintos roles:
          </p>
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleQuickFill('admin@hospital.org')}
              className="px-2 py-1.5 bg-white hover:bg-purple-50 hover:border-purple-300 border border-slate-200 rounded-lg text-[11px] font-semibold text-purple-700 transition shadow-sm text-center cursor-pointer"
            >
              Admin TI
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('carlos.tecnico@hospital.org')}
              className="px-2 py-1.5 bg-white hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded-lg text-[11px] font-semibold text-blue-700 transition shadow-sm text-center cursor-pointer"
            >
              Técnico TI
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('maria.medica@hospital.org')}
              className="px-2 py-1.5 bg-white hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 rounded-lg text-[11px] font-semibold text-emerald-700 transition shadow-sm text-center cursor-pointer"
            >
              Personal Clínico
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
