'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Ticket, User, TicketStatus, TicketPriority } from '@/lib/types';
import { StatusBadge, PriorityBadge } from '@/components/TicketBadge';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowLeft,
  Printer,
  UserCheck,
  Calendar,
  MessageSquare,
  Send,
  CheckCircle2,
  Lock,
  Tag,
  Clock,
  Building,
  AlertTriangle,
  Eye,
  FileText,
  X,
  Hand,
} from 'lucide-react';
import { TicketVoucher } from '@/components/TicketVoucher';

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;
  const { currentUser } = useAuth();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Comentarios y notas
  const [newComment, setNewComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [sendingComment, setSendingComment] = useState(false);

  // Notas de solución
  const [solutionNotes, setSolutionNotes] = useState('');
  const [savingSolution, setSavingSolution] = useState(false);

  // Modal de vista previa del comprobante oficial
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [justCreated, setJustCreated] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('created') === 'true') {
        setJustCreated(true);
      }
    }
  }, []);

  const fetchTicket = async () => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`);
      if (res.ok) {
        const data = await res.json();
        setTicket(data);
        if (data.solutionNotes) setSolutionNotes(data.solutionNotes);
      } else {
        router.push('/tickets');
      }
    } catch (err) {
      console.error('Error al cargar ticket:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
    // Cargar lista de técnicos
    async function loadTechs() {
      try {
        const res = await fetch('/api/users');
        if (res.ok) {
          const users: User[] = await res.json();
          setTechnicians(users.filter((u) => u.role === 'TECNICO'));
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadTechs();
  }, [ticketId]);

  const updateTicketField = async (payload: Partial<any>) => {
    if (!ticket) return;
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          updatedByUserId: currentUser?.id,
        }),
      });
      if (res.ok) {
        fetchTicket();
      }
    } catch (err) {
      console.error('Error al actualizar ticket:', err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUser || !ticket) return;

    setSendingComment(true);
    try {
      const res = await fetch(`/api/tickets/${ticket.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          message: newComment.trim(),
          isInternal,
        }),
      });

      if (res.ok) {
        setNewComment('');
        setIsInternal(false);
        fetchTicket();
      }
    } catch (err) {
      console.error('Error al enviar comentario:', err);
    } finally {
      setSendingComment(false);
    }
  };

  const handleSaveSolution = async () => {
    if (!ticket) return;
    setSavingSolution(true);
    await updateTicketField({
      solutionNotes,
      status: 'RESUELTO',
    });
    setSavingSolution(false);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading || !ticket) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Si el usuario es personal clínico/hospitalario y el ticket no es suyo ni es una alerta hospitalaria, denegar acceso por privacidad
  if (currentUser?.role === 'USUARIO' && ticket.authorId !== currentUser.id && !ticket.title.includes('[ALERTA HOSPITAL]')) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-lg mx-auto my-12 space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Acceso No Autorizado</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Por políticas de privacidad hospitalaria, no puedes visualizar las incidencias reportadas por otros servicios o departamentos.
        </p>
        <div className="pt-2">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold text-xs px-4 py-2.5 rounded-lg shadow-sm hover:bg-blue-700 transition"
          >
            <span>Volver a Mis Solicitudes</span>
          </Link>
        </div>
      </div>
    );
  }

  // Filtrar notas internas: el personal clínico no debe ver las notas técnicas confidenciales
  const visibleComments =
    ticket?.comments?.filter(
      (c: any) => !c.isInternal || currentUser?.role !== 'USUARIO'
    ) || [];

  return (
    <>
      <div className="space-y-6 max-w-6xl mx-auto print:hidden">
        {/* Botones de Cabecera (No imprimibles) */}
        <div className="flex items-center justify-between print:hidden">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al listado</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowPreviewModal(true)}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-lg border border-slate-200 transition cursor-pointer"
            >
              <Eye className="w-4 h-4 text-slate-500" />
              <span>Vista Previa Boleta</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 bg-[#0066cc] hover:bg-[#0055b3] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm transition cursor-pointer"
            >
              <Printer className="w-4 h-4 text-white" />
              <span>Descargar PDF / Imprimir Ficha</span>
            </button>
          </div>
        </div>

        {/* Notificación tras crear el ticket */}
        {justCreated && (
          <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-emerald-900 shadow-sm animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-900">
                  ¡Ticket creado exitosamente! Código: <span className="font-mono underline">{ticket.ticketNumber}</span>
                </p>
                <p className="text-[11px] text-emerald-700">
                  Ya puedes descargar o imprimir el comprobante oficial en PDF con los datos del formulario.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <button
                onClick={() => setShowPreviewModal(true)}
                className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm transition cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Ver Boleta</span>
              </button>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-emerald-700" />
                <span>Descargar PDF</span>
              </button>
            </div>
          </div>
        )}

        {/* Encabezado del Ticket */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="font-mono text-sm font-bold text-[#0066cc] bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                {ticket.ticketNumber}
              </span>
              <PriorityBadge priority={ticket.priority} />
              <StatusBadge status={ticket.status} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 leading-tight">
              {ticket.title}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Reportado el{' '}
              {new Date(ticket.createdAt).toLocaleString('es-ES', {
                dateStyle: 'long',
                timeStyle: 'short',
              })}{' '}
              por <span className="font-semibold text-slate-700">{ticket.author?.name || 'Solicitante'}</span>
            </p>
          </div>

          <div className="hidden print:block text-right text-xs text-slate-500">
            <p className="font-bold text-slate-900 text-sm">Ficha Técnica de Incidencia</p>
            <p>MediTicket • Soporte TI Hospitalario</p>
          </div>
        </div>

        {/* Cuerpo Principal: 2 Columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna Izquierda (Detalle y Trazabilidad) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Descripción del Problema */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-blue-600" />
                <span>Descripción de la Incidencia</span>
              </h3>
              <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
                {ticket.description}
              </p>
            </div>

            {/* Solución Técnica (Editable para el técnico o vista pública) */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Diagnóstico y Solución Técnica</span>
                </h3>
                {ticket.resolvedAt && (
                  <span className="text-[11px] text-emerald-600 font-medium">
                    Resuelto el {new Date(ticket.resolvedAt).toLocaleDateString('es-ES')}
                  </span>
                )}
              </div>

              {currentUser?.role !== 'USUARIO' ? (
                <div className="space-y-3">
                  <textarea
                    rows={3}
                    value={solutionNotes}
                    onChange={(e) => setSolutionNotes(e.target.value)}
                    placeholder="Describe los pasos técnicos realizados, componentes reparados o software reinstalado para dar por solucionado el ticket..."
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={handleSaveSolution}
                      disabled={savingSolution || !solutionNotes.trim()}
                      className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow-sm disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {savingSolution ? 'Guardando...' : 'Guardar y Marcar Resuelto'}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-lg border border-slate-100 italic">
                  {ticket.solutionNotes ||
                    'El equipo de soporte aún se encuentra trabajando en la solución técnica.'}
                </p>
              )}
            </div>

            {/* Trazabilidad y Comentarios */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-indigo-600" />
                <span>Línea de Tiempo y Trazabilidad ({visibleComments.length})</span>
              </h3>

              {/* Listado de mensajes / eventos */}
              <div className="space-y-4 divide-y divide-slate-100">
                {visibleComments.length > 0 ? (
                  visibleComments.map((comment: any) => (
                    <div key={comment.id} className="pt-3 first:pt-0">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-800">
                          {comment.user?.name || 'Sistema'}
                          <span className="text-[10px] text-slate-400 font-normal ml-2">
                            ({comment.user?.role?.toLowerCase() || 'automático'})
                          </span>
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(comment.createdAt).toLocaleString('es-ES', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                      <div
                        className={`text-xs p-3 rounded-lg leading-relaxed ${comment.isInternal
                          ? 'bg-amber-50 border border-amber-200 text-amber-900'
                          : 'bg-slate-50 border border-slate-100 text-slate-700'
                          }`}
                      >
                        {comment.isInternal && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 uppercase mb-1 block">
                            <Lock className="w-3 h-3" /> Nota interna de soporte
                          </span>
                        )}
                        {comment.message}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    Sin comentarios registrados aún.
                  </p>
                )}
              </div>

              {/* Formulario para agregar nuevo comentario */}
              <form onSubmit={handleAddComment} className="pt-4 border-t border-slate-100 space-y-3 print:hidden">
                <textarea
                  rows={2}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Escribe un mensaje de seguimiento o respuesta técnica..."
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <div className="flex items-center justify-between">
                  {currentUser?.role !== 'USUARIO' && (
                    <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isInternal}
                        onChange={(e) => setIsInternal(e.target.checked)}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span>Nota interna (solo visible para técnicos y admin)</span>
                    </label>
                  )}

                  <button
                    type="submit"
                    disabled={sendingComment || !newComment.trim()}
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow-sm ml-auto disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sendingComment ? 'Enviando...' : 'Comentar'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Columna Derecha (Acciones Rápidas, Estatus y Asignación) */}
          <div className="space-y-6">
            {/* Tarjeta de Control de Estado y Técnico */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Control de la Incidencia
              </h3>

              {/* Selector de Estado */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Estatus actual del pedido/ticket:
                </label>
                {currentUser?.role !== 'USUARIO' ? (
                  <select
                    value={ticket.status}
                    onChange={(e) =>
                      updateTicketField({ status: e.target.value as TicketStatus })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium text-slate-800"
                  >
                    <option value="ABIERTO">Abierto (Nuevo reporte)</option>
                    <option value="ASIGNADO">Asignado a técnico</option>
                    <option value="EN_PROCESO">En Proceso / Diagnóstico</option>
                    <option value="EN_ESPERA">En Espera (Repuestos / Usuario)</option>
                    <option value="RESUELTO">Resuelto</option>
                    <option value="CERRADO">Cerrado definitivamente</option>
                  </select>
                ) : (
                  <div className="pt-1">
                    <StatusBadge status={ticket.status} />
                  </div>
                )}
              </div>

              {/* A quién va dirigido (Asignación de Técnico en Sótano 1) */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600">
                  Técnico a cargo (Soporte TI — Sótano 1):
                </label>
                {currentUser?.role === 'ADMIN' || currentUser?.role === 'TECNICO' ? (
                  <>
                    {ticket.assignedToId !== currentUser.id &&
                      ticket.status !== 'RESUELTO' &&
                      ticket.status !== 'CERRADO' && (
                        <button
                          type="button"
                          onClick={() => updateTicketField({ assignedToId: currentUser.id })}
                          className="w-full inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-3 rounded-lg shadow-sm transition cursor-pointer"
                        >
                          <Hand className="w-3.5 h-3.5" />
                          <span>Tomar este ticket (Asignármelo)</span>
                        </button>
                      )}
                    <select
                      value={ticket.assignedToId || ''}
                      onChange={(e) =>
                        updateTicketField({ assignedToId: e.target.value || null })
                      }
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium text-slate-800"
                    >
                      <option value="">Sin asignar (Cola de Sótano 1)</option>
                      {technicians.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.department || 'Sótano 1 — Soporte Técnico TI'})
                        </option>
                      ))}
                    </select>
                  </>
                ) : (
                  <p className="text-xs font-medium text-slate-800">
                    {ticket.assignedTo?.name || 'En cola de Soporte Técnico (Sótano 1)'}
                  </p>
                )}
              </div>

              {/* Cambio de Prioridad */}
              {currentUser?.role !== 'USUARIO' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nivel de Prioridad:
                  </label>
                  <select
                    value={ticket.priority}
                    onChange={(e) =>
                      updateTicketField({ priority: e.target.value as TicketPriority })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="BAJA">Baja</option>
                    <option value="MEDIA">Media</option>
                    <option value="ALTA">Alta</option>
                    <option value="CRITICA">Crítica</option>
                  </select>
                </div>
              )}
            </div>

            {/* Información del Solicitante y Ubicación */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Datos del Solicitante
              </h3>

              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Nombre:</span>
                  <span className="font-semibold text-slate-800">
                    {ticket.author?.name}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Email:</span>
                  <span className="font-medium text-slate-800">
                    {ticket.author?.email}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Servicio / Área:</span>
                  <span className="font-medium text-slate-800">
                    {ticket.author?.department || 'Servicio Clínico / Sede Central'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Categoría:</span>
                  <span className="font-medium text-blue-600">
                    {ticket.category?.name}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* ========================================================================= */}
      {/* BOLETA OFICIAL IMPRIMIBLE: ÚNICO ELEMENTO QUE APARECE EN EL PDF / IMPRESIÓN */}
      {/* ========================================================================= */}
      <div className="hidden print:block w-full">
        <TicketVoucher ticket={ticket} />
      </div>

      {/* MODAL DE VISTA PREVIA DEL COMPROBANTE OFICIAL */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
            {/* Cabecera del Modal */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[#0066cc]" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Recuadro Oficial del Ticket (Formato PDF / Impresión)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Solo este recuadro con los datos completados en el formulario saldrá en el PDF
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                title="Cerrar vista previa"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenido scrolleable con el recuadro del ticket */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-100/70">
              <TicketVoucher ticket={ticket} />
            </div>

            {/* Acciones del Modal */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex items-center justify-between">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 transition cursor-pointer"
              >
                Cerrar vista previa
              </button>
              <button
                onClick={() => {
                  setShowPreviewModal(false);
                  setTimeout(() => handlePrint(), 150);
                }}
                className="inline-flex items-center gap-2 bg-[#0066cc] hover:bg-[#0055b3] text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Descargar PDF / Imprimir Ahora</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
