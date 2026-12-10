'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { HOSPITAL_AREAS, OTHER_AREA_VALUE } from '@/lib/hospitalAreas';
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
  ShieldCheck,
  Monitor,
} from 'lucide-react';
import { MediTicketLogo } from '@/components/MediTicketLogo';

export default function RegisterPage() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedArea, setSelectedArea] = useState<string>(HOSPITAL_AREAS[0]);
  const [customArea, setCustomArea] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Por favor llena todos los campos obligatorios.');
      return;
    }

    const finalDepartment =
      selectedArea === OTHER_AREA_VALUE ? customArea.trim() : selectedArea;

    if (!finalDepartment) {
      setErrorMsg('Por favor especifica el área o servicio del hospital donde trabajas.');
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
      department: finalDepartment,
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
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-200/90">
            <MediTicketLogo theme="light" size="md" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Registro de Personal del Hospital
          </h2>
          <p className="text-xs text-slate-500 max-w-md">
            Crea tu cuenta de solicitante para reportar fallas en computadoras, impresoras, red o software de tu área de trabajo.
          </p>
        </div>

        {/* Tarjeta del Formulario */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-7 sm:p-8 space-y-5">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Banner informativo de perfil asignado */}
          <div className="p-3.5 rounded-xl bg-sky-50/80 border border-sky-200/80 flex items-start gap-2.5 text-xs text-sky-900">
            <Monitor className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sky-900">Perfil asignado: Personal del Hospital (Solicitante)</p>
              <p className="text-[11px] text-sky-700 mt-0.5 leading-relaxed">
                Podrás reportar incidencias técnicas de las máquinas de tu área y dar seguimiento a tus tickets.
              </p>
            </div>
          </div>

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
                  placeholder="Ej: Dr. Andrés Morales / Lic. Sofía Castro"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>
            </div>

            {/* Correo */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Correo Electrónico Institucional <span className="text-rose-500">*</span>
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

            {/* Selector controlado de Área / Servicio del Hospital */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Servicio / Área del Hospital donde usas tu equipo <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition cursor-pointer font-medium text-slate-800"
                >
                  {HOSPITAL_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                  <option value={OTHER_AREA_VALUE}>Otra área o servicio del hospital...</option>
                </select>
              </div>

              {selectedArea === OTHER_AREA_VALUE && (
                <input
                  type="text"
                  required
                  value={customArea}
                  onChange={(e) => setCustomArea(e.target.value)}
                  placeholder="Escribe el nombre exacto de tu área (ej: Pediatría Piso 3)"
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              )}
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
              <UserPlus className="w-4 h-4" />
              <span>{loading ? 'Registrando cuenta...' : 'Crear Cuenta de Solicitante'}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </form>

          {/* Aviso de seguridad sobre roles privilegiados */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2 text-[11px] text-slate-600">
            <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
            <span>
              <strong>¿Eres Técnico TI o Administrador?</strong> Por políticas de seguridad hospitalaria, las cuentas con permisos técnicos o administrativos son autorizadas y creadas únicamente por la <strong>Jefatura de TI</strong>.
            </span>
          </div>

          {/* Enlace para volver al Login */}
          <div className="pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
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
