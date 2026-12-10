'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Ticket, TicketStatus } from '@/lib/types';
import { PriorityBadge } from '@/components/TicketBadge';
import {
  ChevronLeft,
  ChevronRight,
  User as UserIcon,
  Filter,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Hand,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface ColumnDef {
  key: TicketStatus;
  title: string;
  badgeBg: string;
  badgeText: string;
}

const COLUMNS: ColumnDef[] = [
  {
    key: 'ABIERTO',
    title: '1. Abiertos / Nuevos',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
  },
  {
    key: 'ASIGNADO',
    title: '2. Asignados',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800',
  },
  {
    key: 'EN_PROCESO',
    title: '3. En Proceso',
    badgeBg: 'bg-indigo-100',
    badgeText: 'text-indigo-800',
  },
  {
    key: 'EN_ESPERA',
    title: '4. En Espera',
    badgeBg: 'bg-orange-100',
    badgeText: 'text-orange-800',
  },
  {
    key: 'RESUELTO',
    title: '5. Resueltos',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-800',
  },
];

export default function KanbanPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTech, setFilterTech] = useState('');
  const { currentUser } = useAuth();

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/tickets');
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (err) {
      console.error('Error al cargar tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Actualiza primero en pantalla para respuesta rapida y luego sincroniza con el servidor
  const moveStatus = async (ticket: Ticket, newStatus: TicketStatus) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticket.id ? { ...t, status: newStatus } : t))
    );

    try {
      await fetch(`/api/tickets/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          updatedByUserId: currentUser?.id,
        }),
      });
      fetchTickets();
    } catch (err) {
      console.error('Error al actualizar estado:', err);
      fetchTickets();
    }
  };

  const handleTakeTicket = async (ticket: Ticket) => {
    if (!currentUser) return;
    try {
      await fetch(`/api/tickets/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignedToId: currentUser.id,
          updatedByUserId: currentUser.id,
        }),
      });
      fetchTickets();
    } catch (err) {
      console.error('Error al tomar ticket:', err);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    if (!filterTech) return true;
    return t.assignedToId === filterTech;
  });

  const getTicketsByStatus = (status: TicketStatus) => {
    return filteredTickets.filter((t) => t.status === status);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Protección de rol: el personal clínico/solicitante no debe acceder al tablero operativo
  if (currentUser?.role === 'USUARIO') {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-lg mx-auto my-12 space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Área Operativa de Soporte Técnico</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          El Tablero Kanban es un espacio de trabajo técnico reservado para el personal de soporte y administración. Para consultar el estado de tus solicitudes, por favor visita tu panel personal.
        </p>
        <div className="pt-2">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold text-xs px-4 py-2.5 rounded-lg shadow-sm hover:bg-blue-700 transition"
          >
            <span>Ir a Mis Solicitudes</span>
          </Link>
        </div>
      </div>
    );
  }

  // Lista de técnicos para filtro
  const technicians = Array.from(
    new Set(tickets.map((t) => t.assignedTo).filter(Boolean))
  );

  return (
    <div className="space-y-6">
      {/* Encabezado y Filtros */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Tablero Kanban de Soporte - Sótano 1
          </h2>
          <p className="text-sm text-slate-500">
            Flujo visual compartido del equipo de Soporte Técnico TI en tiempo real
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-lg px-3 py-1.5 shadow-sm text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-500">Filtrar por técnico:</span>
            <select
              value={filterTech}
              onChange={(e) => setFilterTech(e.target.value)}
              className="bg-transparent font-medium text-slate-700 outline-none cursor-pointer"
            >
              <option value="">Todos los técnicos</option>
              {technicians.map((tech: any) => (
                <option key={tech.id} value={tech.id}>
                  {tech.name}
                </option>
              ))}
            </select>
          </div>

          <Link
            href="/tickets/nuevo"
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Nuevo Ticket</span>
          </Link>
        </div>
      </div>

      {/* Columnas Kanban */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col, colIndex) => {
          const colTickets = getTicketsByStatus(col.key);

          return (
            <div
              key={col.key}
              className="bg-slate-100/90 rounded-xl p-3 border border-slate-200/80 flex flex-col min-w-[260px]"
            >
              {/* Encabezado de Columna */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                <span className="font-bold text-xs text-slate-800 tracking-wide uppercase">
                  {col.title}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold ${col.badgeBg} ${col.badgeText}`}
                >
                  {colTickets.length}
                </span>
              </div>

              {/* Contenedor de Tarjetas */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[calc(100vh-280px)] pr-1">
                {colTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-3 group"
                  >
                    <div>
                      {/* Código y Prioridad */}
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-xs font-bold text-blue-600">
                          {ticket.ticketNumber}
                        </span>
                        <PriorityBadge priority={ticket.priority} />
                      </div>

                      {/* Título */}
                      <Link
                        href={`/tickets/${ticket.id}`}
                        className="font-medium text-xs text-slate-900 hover:text-blue-600 line-clamp-2 block leading-snug"
                      >
                        {ticket.title}
                      </Link>

                      {/* Categoría */}
                      <span className="inline-block mt-2 text-[11px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                        {ticket.category?.name}
                      </span>
                    </div>

                    {/* Footer de Tarjeta: Asignado y Botones de Transición */}
                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                      {/* Técnico Asignado */}
                      <div className="flex items-center gap-1.5 text-slate-600 text-[11px] truncate" title={ticket.assignedTo ? `Asignado a: ${ticket.assignedTo.name}` : 'Sin asignar'}>
                        <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center shrink-0">
                          <UserIcon className="w-3 h-3 text-slate-500" />
                        </div>
                        <span className="truncate max-w-[90px]">
                          {ticket.assignedTo ? ticket.assignedTo.name.split(' ')[0] : 'Sin asignar'}
                        </span>
                      </div>

                      {/* Botones de tomar ticket y navegación de estado */}
                      <div className="flex items-center gap-1">
                        {currentUser &&
                          ticket.assignedToId !== currentUser.id &&
                          ticket.status !== 'RESUELTO' &&
                          ticket.status !== 'CERRADO' && (
                            <button
                              type="button"
                              onClick={() => handleTakeTicket(ticket)}
                              title="Tomar este ticket (asignármelo)"
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-bold transition cursor-pointer"
                            >
                              <Hand className="w-2.5 h-2.5" />
                              <span>Tomar</span>
                            </button>
                          )}
                        {colIndex > 0 && (
                          <button
                            onClick={() =>
                              moveStatus(ticket, COLUMNS[colIndex - 1].key)
                            }
                            title={`Mover a ${COLUMNS[colIndex - 1].title}`}
                            className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {colIndex < COLUMNS.length - 1 && (
                          <button
                            onClick={() =>
                              moveStatus(ticket, COLUMNS[colIndex + 1].key)
                            }
                            title={`Mover a ${COLUMNS[colIndex + 1].title}`}
                            className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {colTickets.length === 0 && (
                  <div className="h-24 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center text-[11px] text-slate-400">
                    Sin tickets en esta columna
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
