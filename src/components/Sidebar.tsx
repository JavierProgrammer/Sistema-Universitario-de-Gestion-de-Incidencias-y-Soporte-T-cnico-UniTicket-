'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  Kanban,
  Ticket,
  PlusCircle,
  Users,
  Headphones,
  LogOut,
  Shield,
  Wrench,
  User as UserIcon,
  HelpCircle,
  FolderClock,
} from 'lucide-react';
import { MediTicketLogo } from '@/components/MediTicketLogo';

export function Sidebar() {
  const pathname = usePathname();
  const { currentUser, logout } = useAuth();

  // Ocultar Sidebar en páginas de autenticación
  if (pathname === '/login' || pathname === '/registro') {
    return null;
  }

  // Navegación adaptativa según el rol (RBAC)
  const isPersonalHospitalario = currentUser?.role === 'USUARIO';

  const navItems = isPersonalHospitalario
    ? [
      {
        name: 'Mi Panel de Solicitudes',
        href: '/',
        icon: LayoutDashboard,
      },
      {
        name: 'Mis Tickets',
        href: '/tickets',
        icon: FolderClock,
      },
      {
        name: 'Reportar Incidencia',
        href: '/tickets/nuevo',
        icon: PlusCircle,
      },
      {
        name: 'Canales de Soporte TI',
        href: '/usuarios',
        icon: HelpCircle,
      },
    ]
    : [
      {
        name: 'Panel de Control TI',
        href: '/',
        icon: LayoutDashboard,
      },
      {
        name: 'Tablero Kanban',
        href: '/kanban',
        icon: Kanban,
      },
      {
        name: 'Gestión de Tickets',
        href: '/tickets',
        icon: Ticket,
      },
      {
        name: 'Emitir Ticket',
        href: '/tickets/nuevo',
        icon: PlusCircle,
      },
      {
        name: 'Directorio de Personal',
        href: '/usuarios',
        icon: Users,
      },
    ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 min-h-screen flex flex-col border-r border-slate-800 shrink-0 print:hidden">
      {/* Brand / Logo MediTicket */}
      <div className="p-5 border-b border-slate-800 flex items-center">
        <MediTicketLogo theme="dark" size="md" />
      </div>

      {/* Perfil del Usuario Real Autenticado */}
      <div className="p-4 mx-3 my-4 bg-slate-800/80 rounded-xl border border-slate-700/60 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Sesión Activa
          </span>
          {currentUser?.role === 'ADMIN' && (
            <span className="inline-flex items-center gap-1 text-[10px] bg-purple-900/60 text-purple-300 px-2 py-0.5 rounded-full border border-purple-700 font-semibold">
              <Shield className="w-2.5 h-2.5" /> Administrador
            </span>
          )}
          {currentUser?.role === 'TECNICO' && (
            <span className="inline-flex items-center gap-1 text-[10px] bg-blue-900/60 text-blue-300 px-2 py-0.5 rounded-full border border-blue-700 font-semibold">
              <Wrench className="w-2.5 h-2.5" /> Técnico TI
            </span>
          )}
          {currentUser?.role === 'USUARIO' && (
            <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-900/60 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-700 font-semibold">
              <UserIcon className="w-2.5 h-2.5" /> Personal Clínico
            </span>
          )}
        </div>

        <div className="space-y-0.5">
          <p className="text-xs font-bold text-white truncate">
            {currentUser?.name || 'Cargando...'}
          </p>
          <p className="text-[11px] text-slate-400 truncate">
            {currentUser?.email || ''}
          </p>
          <p className="text-[10px] text-slate-500 truncate pt-0.5">
            Servicio: {currentUser?.department || 'General'}
          </p>
        </div>

        {/* Botón de Cerrar Sesión */}
        <button
          onClick={() => logout()}
          className="w-full flex items-center justify-center gap-2 py-1.5 px-3 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/50 rounded-lg text-xs font-semibold transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Cerrar Sesión</span>
        </button>
      </div>

      {/* Navigation Links Filtrados por Rol */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800 text-xs text-slate-500 flex items-center justify-between">
        <span>Sistema TI v1.0</span>
        <span className="flex items-center gap-1 text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Conectado
        </span>
      </div>
    </aside>
  );
}
