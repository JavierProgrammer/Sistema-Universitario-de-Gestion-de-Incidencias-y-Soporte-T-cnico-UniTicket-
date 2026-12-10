'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Role } from '@/lib/types';
import {
  UserPlus,
  Lock,
  Mail,
  User,
  Building,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  Shield,
  Wrench,
  Stethoscope,
} from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('USUARIO');
  const [department, setDepartment] = useState('Urgencias y Triaje');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Por favor llena todos los campos obligatorios.');
      return;
    }

    if (password.length < 3) {
      setErrorMsg('La contraseña debe tener al menos 3 caracteres.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const res = await register({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
      department: department.trim(),
    });

    if (!res.success) {
      setErrorMsg(res.error || 'Error al procesar el registro.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center py-8 px-4">
      <div className="max-w-lg w-full space-y-6">
        {/* Cabecera */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-600 text-white shadow-xl shadow-indigo-500/20 mb-2">
            <UserPlus className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Registro de Cuenta Hospitalaria
          </h2>
          <p className="text-xs text-slate-500">
            Crea tu usuario en MediTicket con tu servicio o área hospitalaria correspondiente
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
            {/* Nombre Completo */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nombre y Apellido <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Dr. Andrés Morales"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>
            </div>

            {/* Correo */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Correo Electrónico <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="andres.morales@hospital.org"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>
            </div>

            {/* Selector de Rol Real */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Rol dentro del Hospital <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Opción 1: Solicitante */}
                <button
                  type="button"
                  onClick={() => setRole('USUARIO')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition ${
                    role === 'USUARIO'
                      ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Stethoscope className={`w-4 h-4 ${role === 'USUARIO' ? 'text-emerald-600' : 'text-slate-500'}`} />
                    {role === 'USUARIO' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </div>
                  <span className="text-xs font-bold text-slate-800">Personal Clínico</span>
                  <span className="text-[10px] text-slate-500 leading-tight mt-0.5">Médico, Enfermería o Admisión</span>
                </button>

                {/* Opción 2: Técnico */}
                <button
                  type="button"
                  onClick={() => setRole('TECNICO')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition ${
                    role === 'TECNICO'
                      ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Wrench className={`w-4 h-4 ${role === 'TECNICO' ? 'text-blue-600' : 'text-slate-500'}`} />
                    {role === 'TECNICO' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
                  </div>
                  <span className="text-xs font-bold text-slate-800">Técnico TI</span>
                  <span className="text-[10px] text-slate-500 leading-tight mt-0.5">Atiende incidencias</span>
                </button>

                {/* Opción 3: Admin */}
                <button
                  type="button"
                  onClick={() => setRole('ADMIN')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition ${
                    role === 'ADMIN'
                      ? 'border-purple-500 bg-purple-50/60 ring-2 ring-purple-500/20'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Shield className={`w-4 h-4 ${role === 'ADMIN' ? 'text-purple-600' : 'text-slate-500'}`} />
                    {role === 'ADMIN' && <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />}
                  </div>
                  <span className="text-xs font-bold text-slate-800">Administrador</span>
                  <span className="text-[10px] text-slate-500 leading-tight mt-0.5">Control y reportes</span>
                </button>
              </div>
            </div>

            {/* Servicio / Área Hospitalaria */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Servicio / Área Hospitalaria
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Ej: Urgencias, UCI, Laboratorio Clínico, Farmacia..."
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Contraseña <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Crea una contraseña segura"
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
              <span>{loading ? 'Registrando en base de datos...' : 'Completar Registro'}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </form>

          {/* Enlace para volver al Login */}
          <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            ¿Ya tienes una cuenta registrada?{' '}
            <Link
              href="/login"
              className="font-bold text-blue-600 hover:text-blue-700 underline"
            >
              Inicia sesión aquí
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
