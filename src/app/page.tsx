'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Ticket as TicketIcon,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Users,
  Layers,
  PlusCircle,
  HelpCircle,
  FolderClock,
  Sparkles,
  ShieldAlert,
  Megaphone,
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from '@/components/TicketBadge';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useAuth } from '@/context/AuthContext';
import { Ticket } from '@/lib/types';

interface StatsData {
  summary: {
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
  };
  categoryStats: { name: string; count: number }[];
  priorityStats: { name: string; count: number }[];
  technicianStats: {
    name: string;
    fullName: string;
    activos: number;
    resueltos: number;
  }[];
  recentTickets: any[];
}

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [myTickets, setMyTickets] = useState<Ticket[]>([]);
  const [hospitalAlerts, setHospitalAlerts] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const isClinicalUser = currentUser?.role === 'USUARIO';

  useEffect(() => {
    async function fetchData() {
      try {
        // Cargar alertas generales del hospital activas
        const alertsRes = await fetch('/api/tickets?search=ALERTA');
        if (alertsRes.ok) {
          const alertData: Ticket[] = await alertsRes.json();
          const activeAlerts = alertData.filter(
            (t) =>
              t.title.includes('[ALERTA HOSPITAL]') &&
              t.status !== 'RESUELTO' &&
              t.status !== 'CERRADO'
          );
          setHospitalAlerts(activeAlerts);
        }

        if (isClinicalUser && currentUser) {
          // Para personal hospitalario: cargar solo sus tickets
          const res = await fetch(`/api/tickets?authorId=${currentUser.id}`);
          if (res.ok) {
            const data = await res.json();
            setMyTickets(data);
          }
        } else {
          // Para técnicos y administradores: cargar métricas globales
          const res = await fetch('/api/stats');
          if (res.ok) {
            const data = await res.json();
            setStats(data);
          }
        }
      } catch (err) {
        console.error('Error cargando datos del panel:', err);
      } finally {
        setLoading(false);
      }
    }

    if (currentUser) {
      fetchData();
    }
  }, [currentUser, isClinicalUser]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // ==========================================
  // VISTA 1: PORTAL PARA PERSONAL CLÍNICO / SOLICITANTE
  // ==========================================
  if (isClinicalUser) {
    const activeTickets = myTickets.filter(
      (t) => t.status !== 'RESUELTO' && t.status !== 'CERRADO'
    );
    const resolvedTickets = myTickets.filter(
      (t) => t.status === 'RESUELTO' || t.status === 'CERRADO'
    );

    return (
      <div className="space-y-8">
        {/* Banner de Alerta General del Hospital (Si existe falla masiva de red clínica, HIS/HCE o servidores) */}
        {hospitalAlerts.length > 0 && (
          <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-2xl p-5 shadow-lg flex items-start gap-4 border border-amber-400">
            <div className="p-2.5 bg-black/20 rounded-xl text-white shrink-0 mt-0.5">
              <Megaphone className="w-6 h-6 animate-pulse" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="bg-black/30 text-white text-[10px] uppercase font-black px-2 py-0.5 rounded tracking-wider">
                  Comunicado TI Hospitalario
                </span>
                <span className="text-xs text-amber-100 font-medium">
                  Aviso para todo el personal del hospital
                </span>
              </div>
              <h4 className="text-base font-extrabold text-white">
                {hospitalAlerts[0].title.replace('[ALERTA HOSPITAL] ', '')}
              </h4>
              <p className="text-xs text-white/95 leading-relaxed">
                {hospitalAlerts[0].description}
              </p>
              <p className="text-[11px] text-amber-100 font-medium pt-1">
                Estado: <strong>{hospitalAlerts[0].status}</strong> • Técnico a cargo:{' '}
                <strong>{hospitalAlerts[0].assignedTo?.name || 'Equipo Central de Redes y Sistemas'}</strong>
              </p>
            </div>
          </div>
        )}

        {/* Banner de Bienvenida Hospitalaria */}
        <div className="bg-gradient-to-r from-sky-700 via-blue-700 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 bg-white/10 text-white text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Portal de Soporte TI para Personal Clínico y Administrativo
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Hola, {currentUser?.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 max-w-xl">
                Bienvenido/a a la mesa de ayuda tecnológica hospitalaria. Desde aquí puedes reportar fallas en consultorios, estaciones de enfermería, red clínica o sistemas HIS/HCE y hacer seguimiento a tus pedidos.
              </p>
            </div>

            <Link
              href="/tickets/nuevo"
              className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 hover:bg-slate-100 font-bold text-xs px-5 py-3 rounded-xl shadow-md transition self-start md:self-auto shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Reportar Incidencia</span>
            </Link>
          </div>
        </div>

        {/* Tarjetas de Resumen Personal */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Solicitudes
              </p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
                {myTickets.length}
              </h3>
              <span className="text-[11px] text-slate-400">Historial completo</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <TicketIcon className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                En Atención / Pendientes
              </p>
              <h3 className="text-3xl font-extrabold text-amber-600 mt-1">
                {activeTickets.length}
              </h3>
              <span className="text-[11px] text-amber-600 font-medium">
                Con técnico asignado o en proceso
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Resueltas
              </p>
              <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">
                {resolvedTickets.length}
              </h3>
              <span className="text-[11px] text-emerald-600 font-medium">
                Solución confirmada
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Tabla: Mis Incidencias Recientes */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h4 className="text-base font-bold text-slate-900">
                Estado de Mis Reportes Recientes
              </h4>
              <p className="text-xs text-slate-500">
                Seguimiento en tiempo real de tus pedidos de soporte técnico
              </p>
            </div>
            <Link
              href="/tickets"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              <span>Ver todas mis solicitudes</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Código</th>
                  <th className="px-5 py-3">Problema Reportado</th>
                  <th className="px-5 py-3">Categoría</th>
                  <th className="px-5 py-3">Estatus</th>
                  <th className="px-5 py-3">Técnico a Cargo</th>
                  <th className="px-5 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myTickets.length > 0 ? (
                  myTickets.slice(0, 5).map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-slate-50 transition">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-blue-600">
                        {ticket.ticketNumber}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800 line-clamp-1">
                          {ticket.title}
                        </p>
                        <p className="text-xs text-slate-400">
                          {new Date(ticket.createdAt).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {ticket.category?.name}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        {ticket.assignedTo ? (
                          <span className="font-semibold text-slate-800">
                            {ticket.assignedTo.name}
                          </span>
                        ) : (
                          <span className="text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-xs">
                            En espera de asignación
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/tickets/${ticket.id}`}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition"
                        >
                          Ver Avance
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-xs text-slate-400">
                      Aún no has reportado ninguna incidencia técnica.{' '}
                      <Link href="/tickets/nuevo" className="text-blue-600 underline font-semibold">
                        Haz clic aquí para crear tu primera solicitud.
                      </Link>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tarjeta de Asistencia / Mesa de Ayuda */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h5 className="text-sm font-bold text-slate-800">¿Tienes una urgencia tecnológica en tu servicio o consultorio?</h5>
              <p className="text-xs text-slate-500">
                El equipo de Soporte Técnico TI atiende desde <strong>Sótano 1</strong> (Jefatura TI en Sótano 3). Consulta los contactos directos en canales de soporte.
              </p>
            </div>
          </div>
          <Link
            href="/usuarios"
            className="text-xs font-semibold bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-100 transition shrink-0"
          >
            Ver Canales de Soporte
          </Link>
        </div>
      </div>
    );
  }

  // ========================================================
  // VISTA 2: PANEL DE CONTROL GERENCIAL (ADMIN Y TÉCNICO)
  // ========================================================
  const summary = stats?.summary || {
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
  };

  return (
    <div className="space-y-8">
      {/* Banner de Alerta General del Hospital Activa */}
      {hospitalAlerts.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-2xl p-5 shadow-lg flex items-start gap-4 border border-amber-400">
          <div className="p-2.5 bg-black/20 rounded-xl text-white shrink-0 mt-0.5">
            <Megaphone className="w-6 h-6" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-black/30 text-white text-[10px] uppercase font-black px-2 py-0.5 rounded tracking-wider">
                Alerta General del Hospital Activa
              </span>
              <span className="text-xs text-amber-100 font-medium">
                Visible en el panel de todo el personal clínico y técnicos TI
              </span>
            </div>
            <h4 className="text-base font-extrabold text-white">
              {hospitalAlerts[0].title}
            </h4>
            <p className="text-xs text-white/95 leading-relaxed">
              {hospitalAlerts[0].description}
            </p>
            <p className="text-[11px] text-amber-100 font-medium pt-1">
              Estado actual: <strong>{hospitalAlerts[0].status}</strong> • Técnico asignado:{' '}
              <strong>{hospitalAlerts[0].assignedTo?.name || 'Equipo Central de Redes'}</strong>
            </p>
          </div>
        </div>
      )}

      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Panel de Control y Métricas TI
          </h2>
          <p className="text-sm text-slate-500">
            Supervisión operativa, KPIs y rendimiento del equipo de soporte técnico
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/kanban"
            className="inline-flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm transition"
          >
            <Layers className="w-4 h-4" />
            <span>Tablero Kanban</span>
          </Link>
          <Link
            href="/tickets/nuevo"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm transition"
          >
            <span>+ Emitir Incidencia</span>
          </Link>
        </div>
      </div>

      {/* Tarjetas KPI Principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Incidencias
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
              {summary.total}
            </h3>
            <span className="text-[11px] text-slate-400">Registradas en el sistema</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <TicketIcon className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Abiertas / Por Asignar
            </p>
            <h3 className="text-3xl font-extrabold text-amber-600 mt-1">
              {summary.open}
            </h3>
            <span className="text-[11px] text-amber-600 font-medium">
              Requieren atención
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              En Proceso / Espera
            </p>
            <h3 className="text-3xl font-extrabold text-indigo-600 mt-1">
              {summary.inProgress}
            </h3>
            <span className="text-[11px] text-indigo-600 font-medium">
              Con técnicos asignados
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Resueltas / Cerradas
            </p>
            <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">
              {summary.resolved}
            </h3>
            <span className="text-[11px] text-emerald-600 font-medium">
              Solución confirmada
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Gráficos de Analítica */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-bold text-slate-900">
                Incidencias por Categoría
              </h4>
              <p className="text-xs text-slate-500">Distribución de fallas reportadas</p>
            </div>
            <TrendingUp className="w-5 h-5 text-slate-400" />
          </div>
          <div className="h-64">
            {stats?.categoryStats && stats.categoryStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.categoryStats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Tickets" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-slate-400">
                Sin datos suficientes
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-bold text-slate-900">
                Carga por Técnico de Soporte
              </h4>
              <p className="text-xs text-slate-500">Tickets activos vs resueltos por personal</p>
            </div>
            <Users className="w-5 h-5 text-slate-400" />
          </div>
          <div className="h-64">
            {stats?.technicianStats && stats.technicianStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.technicianStats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="activos" name="Activos" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="resueltos" name="Resueltos" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-slate-400">
                Sin técnicos registrados
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabla de Incidencias Recientes */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h4 className="text-base font-bold text-slate-900">
              Últimas Incidencias Reportadas
            </h4>
            <p className="text-xs text-slate-500">Monitoreo global de incidencias en las instalaciones hospitalarias</p>
          </div>
          <Link
            href="/tickets"
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
          >
            <span>Ver todos los tickets</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Código</th>
                <th className="px-5 py-3">Incidencia</th>
                <th className="px-5 py-3">Categoría</th>
                <th className="px-5 py-3">Prioridad</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Asignado a</th>
                <th className="px-5 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats?.recentTickets && stats.recentTickets.length > 0 ? (
                stats.recentTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50 transition">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-blue-600">
                      {ticket.ticketNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800 line-clamp-1">
                        {ticket.title}
                      </p>
                      <p className="text-xs text-slate-400">
                        Por {ticket.author.name} • {ticket.author.department || 'General'}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {ticket.category.name}
                    </td>
                    <td className="px-5 py-3.5">
                      <PriorityBadge priority={ticket.priority} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {ticket.assignedTo ? (
                        <span className="font-semibold text-slate-700">
                          {ticket.assignedTo.name}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Sin asignar</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/tickets/${ticket.id}`}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 px-2.5 py-1.5 rounded-md hover:bg-blue-100 transition"
                      >
                        Ver Detalle
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-xs text-slate-400">
                    No hay tickets reportados aún.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
