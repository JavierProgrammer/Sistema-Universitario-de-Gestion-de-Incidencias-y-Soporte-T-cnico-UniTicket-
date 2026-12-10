'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Ticket, Category } from '@/lib/types';
import { StatusBadge, PriorityBadge } from '@/components/TicketBadge';
import {
  Search,
  PlusCircle,
  Eye,
  RefreshCw,
  UserCheck,
  FolderClock,
  Hand,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function TicketsListPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [viewTab, setViewTab] = useState<'all' | 'assigned' | 'mine'>('all');

  const { currentUser } = useAuth();
  const isClinicalUser = currentUser?.role === 'USUARIO';
  const [takingTicketId, setTakingTicketId] = useState<string | null>(null);

  const handleTakeTicket = async (ticket: Ticket) => {
    if (!currentUser) return;
    setTakingTicketId(ticket.id);
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignedToId: currentUser.id,
          updatedByUserId: currentUser.id,
        }),
      });
      if (res.ok) {
        await loadData();
      }
    } catch (err) {
      console.error('Error al tomar ticket:', err);
    } finally {
      setTakingTicketId(null);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      // Si es personal clínico/hospitalario, solicitar solo sus tickets por API
      const endpoint = isClinicalUser && currentUser
        ? `/api/tickets?authorId=${currentUser.id}`
        : '/api/tickets';

      const [ticketsRes, catRes] = await Promise.all([
        fetch(endpoint),
        fetch('/api/categories'),
      ]);

      if (ticketsRes.ok) {
        const tData = await ticketsRes.json();
        setTickets(tData);
      }
      if (catRes.ok) {
        const cData = await catRes.json();
        setCategories(cData);
      }
    } catch (err) {
      console.error('Error al cargar tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser, isClinicalUser]);

  // Filtrado reactivo en cliente
  const filteredTickets = tickets.filter((t) => {
    // Si no es personal clínico, respetar tabs de técnico/admin
    if (!isClinicalUser) {
      if (viewTab === 'assigned' && currentUser) {
        if (t.assignedToId !== currentUser.id) return false;
      }
      if (viewTab === 'mine' && currentUser) {
        if (t.authorId !== currentUser.id) return false;
      }
    }

    // Búsqueda
    if (search) {
      const q = search.toLowerCase();
      const matchNumber = t.ticketNumber.toLowerCase().includes(q);
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = t.description.toLowerCase().includes(q);
      const matchAuthor = t.author?.name.toLowerCase().includes(q);
      const matchTech = t.assignedTo?.name?.toLowerCase().includes(q);
      if (!matchNumber && !matchTitle && !matchDesc && !matchAuthor && !matchTech) {
        return false;
      }
    }

    // Estado
    if (statusFilter && t.status !== statusFilter) return false;

    // Prioridad
    if (priorityFilter && t.priority !== priorityFilter) return false;

    // Categoría
    if (categoryFilter && t.categoryId !== categoryFilter) return false;

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Encabezado Adaptativo */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isClinicalUser ? 'Mis Solicitudes de Soporte' : 'Gestión y Listado de Tickets TI'}
          </h2>
          <p className="text-sm text-slate-500">
            {isClinicalUser
              ? 'Consulta el estado y avance de las incidencias técnicas que has reportado'
              : 'Cola compartida de Soporte Técnico (Sótano 1) y supervisión TI (Sótano 3)'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            title="Recargar lista"
            className="p-2.5 bg-white border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 transition shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <Link
            href="/tickets/nuevo"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Reportar Incidencia</span>
          </Link>
        </div>
      </div>

      {/* Tabs (Solo visibles para Técnicos y Administradores) */}
      {!isClinicalUser && (
        <div className="flex items-center gap-2 border-b border-slate-200 text-sm">
          <button
            onClick={() => setViewTab('all')}
            className={`pb-3 px-3 font-semibold transition border-b-2 ${viewTab === 'all'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            Todos los Tickets ({tickets.length})
          </button>

          <button
            onClick={() => setViewTab('assigned')}
            className={`pb-3 px-3 font-semibold transition border-b-2 ${viewTab === 'assigned'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            Asignados a mí ({tickets.filter((t) => t.assignedToId === currentUser?.id).length})
          </button>

          <button
            onClick={() => setViewTab('mine')}
            className={`pb-3 px-3 font-semibold transition border-b-2 ${viewTab === 'mine'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            Reportados por mí ({tickets.filter((t) => t.authorId === currentUser?.id).length})
          </button>
        </div>
      )}

      {/* Barra de Filtros */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Búsqueda */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder={isClinicalUser ? 'Buscar por código o palabra...' : 'Buscar código, título, solicitante...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Filtro Estado */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todos los Estados</option>
            <option value="ABIERTO">Abierto</option>
            <option value="ASIGNADO">Asignado</option>
            <option value="EN_PROCESO">En Proceso</option>
            <option value="EN_ESPERA">En Espera</option>
            <option value="RESUELTO">Resuelto</option>
            <option value="CERRADO">Cerrado</option>
          </select>
        </div>

        {/* Filtro Prioridad */}
        <div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todas las Prioridades</option>
            <option value="BAJA">Baja</option>
            <option value="MEDIA">Media</option>
            <option value="ALTA">Alta</option>
            <option value="CRITICA">Crítica / Urgente</option>
          </select>
        </div>

        {/* Filtro Categoría */}
        <div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todas las Categorías</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla de Resultados */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Código</th>
                <th className="px-5 py-3.5">Incidencia Reportada</th>
                <th className="px-5 py-3.5">Categoría</th>
                <th className="px-5 py-3.5">Prioridad</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5">{isClinicalUser ? 'Técnico Responsable' : 'A quién va dirigido'}</th>
                <th className="px-5 py-3.5">Fecha</th>
                <th className="px-5 py-3.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-xs text-slate-400">
                    Cargando tickets...
                  </td>
                </tr>
              ) : filteredTickets.length > 0 ? (
                filteredTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-blue-600">
                      {t.ticketNumber}
                    </td>
                    <td className="px-5 py-3.5 max-w-xs">
                      <Link
                        href={`/tickets/${t.id}`}
                        className="font-medium text-slate-900 hover:text-blue-600 block line-clamp-1"
                      >
                        {t.title}
                      </Link>
                      {!isClinicalUser && (
                        <p className="text-xs text-slate-400 truncate">
                          Solicitante: {t.author?.name} ({t.author?.department || 'Servicio Clínico'})
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">
                      {t.category?.name}
                    </td>
                    <td className="px-5 py-3.5">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {t.assignedTo ? (
                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <UserCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>{t.assignedTo.name}</span>
                        </div>
                      ) : (
                        <span className="text-amber-600 text-xs font-medium bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          Por asignar
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-400">
                      {new Date(t.createdAt).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {!isClinicalUser &&
                          currentUser &&
                          t.assignedToId !== currentUser.id &&
                          t.status !== 'RESUELTO' &&
                          t.status !== 'CERRADO' && (
                            <button
                              type="button"
                              onClick={() => handleTakeTicket(t)}
                              disabled={takingTicketId === t.id}
                              title="Asignarte este ticket desde la cola compartida de Sótano 1"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg hover:bg-emerald-100 transition cursor-pointer disabled:opacity-50"
                            >
                              <Hand className="w-3.5 h-3.5" />
                              <span>{takingTicketId === t.id ? '...' : 'Tomar'}</span>
                            </button>
                          )}
                        <Link
                          href={`/tickets/${t.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-xs text-slate-400">
                    {isClinicalUser
                      ? 'No tienes solicitudes reportadas en este momento.'
                      : 'No se encontraron tickets con los filtros aplicados.'}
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
