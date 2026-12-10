'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { PlusCircle, Shield, Wrench, User as UserIcon, LogOut } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, logout } = useAuth();

  // Ocultar Navbar en páginas de autenticación
  if (pathname === '/login' || pathname === '/registro') {
    return null;
  }

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-10 shadow-sm print:hidden">
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-slate-400">Plataforma:</span>
        <span className="text-xs font-semibold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 flex items-center gap-1.5">
          <span className="text-[#0284c7] font-extrabold">Medi</span><span className="font-bold text-slate-700">Ticket</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-600 font-medium">Soporte TI Hospitalario</span>
        </span>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/tickets/nuevo"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors shadow-sm shadow-blue-500/20"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Nuevo Ticket</span>
        </Link>

        <div className="h-6 w-px bg-slate-200"></div>

        {currentUser && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-600">
              {currentUser.role === 'ADMIN' && <Shield className="w-4 h-4 text-purple-600" />}
              {currentUser.role === 'TECNICO' && <Wrench className="w-4 h-4 text-blue-600" />}
              {currentUser.role === 'USUARIO' && <UserIcon className="w-4 h-4 text-emerald-600" />}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-slate-800 leading-tight">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-slate-500">
                Rol: <span className="capitalize font-semibold text-slate-700">{currentUser.role.toLowerCase()}</span>
              </p>
            </div>

            <button
              onClick={() => logout()}
              title="Cerrar sesión"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition ml-1 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
