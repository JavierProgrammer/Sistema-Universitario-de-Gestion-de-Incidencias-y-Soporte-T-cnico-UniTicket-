'use client';

import React, { useEffect, useState } from 'react';
import { User } from '@/lib/types';
import {
  Users,
  Shield,
  Wrench,
  User as UserIcon,
  Mail,
  Building,
  CheckCircle2,
  HelpCircle,
  PhoneCall,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function UsersDirectoryPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  const isClinicalUser = currentUser?.role === 'USUARIO';

  useEffect(() => {
    async function loadUsers() {
      try {
        const res = await fetch('/api/users');
        if (res.ok) {
          const data = await res.json();
          setUsers(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadUsers();
  }, []);

  const technicians = users.filter((u) => u.role === 'TECNICO');
  const administrators = users.filter((u) => u.role === 'ADMIN');
  const regularUsers = users.filter((u) => u.role === 'USUARIO');

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          {isClinicalUser ? 'Canales de Atención y Mesa de Ayuda TI' : 'Directorio de Personal Hospitalario y Técnicos TI'}
        </h2>
        <p className="text-sm text-slate-500">
          {isClinicalUser
            ? 'Contactos oficiales del equipo técnico TI de guardia y datos de tu cuenta hospitalaria'
            : 'Personal registrado en tiempo real para la asignación y gestión de soporte técnico hospitalario'}
        </p>
      </div>

      {/* Si es personal clínico/hospitalario: Mostrar tarjeta de "Tu Perfil" en primer lugar */}
      {isClinicalUser && currentUser && (
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-500/30">
              Tu Perfil Hospitalario Activo
            </span>
            <span className="text-xs text-slate-400">Rol: Personal Clínico / Solicitante</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-1">
            <div>
              <p className="text-slate-400 text-[11px]">Nombre Registrado</p>
              <p className="text-sm font-bold text-white mt-0.5">{currentUser.name}</p>
            </div>
            <div>
              <p className="text-slate-400 text-[11px]">Correo Institucional</p>
              <p className="text-sm font-semibold text-slate-200 mt-0.5">{currentUser.email}</p>
            </div>
            <div>
              <p className="text-slate-400 text-[11px]">Servicio / Área Hospitalaria</p>
              <p className="text-sm font-semibold text-slate-200 mt-0.5">{currentUser.department || 'Servicio Clínico'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Sección 1: Administradores y Supervisores */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-purple-800 uppercase tracking-wider flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-purple-600" />
          <span>Supervisores de Soporte TI ({administrators.length})</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {administrators.map((u) => (
            <div
              key={u.id}
              className={`bg-white p-5 rounded-xl border shadow-sm flex items-start justify-between ${
                currentUser?.id === u.id ? 'border-purple-500 ring-2 ring-purple-500/20' : 'border-purple-200/80'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-slate-900 text-sm">{u.name}</p>
                  {currentUser?.id === u.id && (
                    <span className="inline-flex items-center gap-1 text-[10px] bg-purple-100 text-purple-700 font-bold px-1.5 py-0.5 rounded">
                      <CheckCircle2 className="w-2.5 h-2.5" /> Tú
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  {u.email}
                </p>
                <p className="text-xs text-purple-700 flex items-center gap-1 pt-1">
                  <Building className="w-3.5 h-3.5" />
                  {u.department || 'Dirección de TI'}
                </p>
              </div>
              <span className="text-[10px] bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded border border-purple-200">
                Supervisor
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Sección 2: Equipo de Técnicos de Soporte */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
          <Wrench className="w-4 h-4 text-blue-600" />
          <span>Técnicos de Soporte TI en Hospital ({technicians.length})</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {technicians.map((u) => (
            <div
              key={u.id}
              className={`bg-white p-5 rounded-xl border shadow-sm flex items-start justify-between ${
                currentUser?.id === u.id ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-blue-200/80'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-slate-900 text-sm">{u.name}</p>
                  {currentUser?.id === u.id && (
                    <span className="inline-flex items-center gap-1 text-[10px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded">
                      <CheckCircle2 className="w-2.5 h-2.5" /> Tú
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  {u.email}
                </p>
                <p className="text-xs text-blue-700 flex items-center gap-1 pt-1">
                  <Building className="w-3.5 h-3.5" />
                  {u.department || 'Mesa de Ayuda'}
                </p>
              </div>
              <span className="text-[10px] bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded border border-blue-200">
                Técnico
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Sección 3: Personal Clínico y Administrativo (SOLO VISIBLE PARA ADMINS Y TÉCNICOS) */}
      {!isClinicalUser && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
            <UserIcon className="w-4 h-4 text-slate-500" />
            <span>Directorio de Solicitantes / Personal Clínico y Administrativo ({regularUsers.length})</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {regularUsers.map((u) => (
              <div
                key={u.id}
                className={`bg-white p-5 rounded-xl border shadow-sm flex items-start justify-between ${
                  currentUser?.id === u.id ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-200'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-slate-900 text-sm">{u.name}</p>
                    {currentUser?.id === u.id && (
                      <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.5 rounded">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Tú
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" />
                    {u.email}
                  </p>
                  <p className="text-xs text-slate-600 flex items-center gap-1 pt-1">
                    <Building className="w-3.5 h-3.5" />
                    {u.department || 'Servicio Clínico'}
                  </p>
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded border border-slate-200">
                  Solicitante
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
