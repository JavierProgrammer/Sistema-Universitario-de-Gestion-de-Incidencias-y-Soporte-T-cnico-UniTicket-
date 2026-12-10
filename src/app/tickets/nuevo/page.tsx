'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Category, User, TicketPriority } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { classifyTicketInput } from '@/lib/ticketClassifier';
import {
  ArrowLeft,
  Send,
  AlertCircle,
  PhoneCall,
  Wrench,
  Megaphone,
  Sparkles,
  Bot,
  Lightbulb,
  CheckCircle2,
  Wand2,
} from 'lucide-react';
import Link from 'next/link';

export default function NewTicketPage() {
  const router = useRouter();
  const { currentUser } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [regularUsers, setRegularUsers] = useState<User[]>([]);

  // Campos del formulario
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('MEDIA');
  const [assignedToId, setAssignedToId] = useState('');

  // Modos especiales para Técnicos y Administradores
  const [reportMode, setReportMode] = useState<'SELF' | 'ON_BEHALF'>('SELF');
  const [onBehalfUserId, setOnBehalfUserId] = useState('');
  const [isGlobalAlert, setIsGlobalAlert] = useState(false);

  // Control de overrides manuales para el clasificador inteligente en tiempo real
  const [manualCategoryOverride, setManualCategoryOverride] = useState(false);
  const [manualPriorityOverride, setManualPriorityOverride] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isStaff = currentUser?.role === 'ADMIN' || currentUser?.role === 'TECNICO';
  const isAdmin = currentUser?.role === 'ADMIN';

  // Análisis en tiempo real por palabras clave (100% local y offline)
  const autoSuggestion = useMemo(
    () => classifyTicketInput(title, description, categories),
    [title, description, categories]
  );

  useEffect(() => {
    if (!autoSuggestion) return;
    if (!manualCategoryOverride) {
      setCategoryId(autoSuggestion.category.id);
    }
    if (!manualPriorityOverride && !isGlobalAlert) {
      setPriority(autoSuggestion.priority);
    }
  }, [autoSuggestion, manualCategoryOverride, manualPriorityOverride, isGlobalAlert]);

  useEffect(() => {
    async function initData() {
      try {
        const [catRes, userRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/users'),
        ]);

        if (catRes.ok) {
          const cats: Category[] = await catRes.json();
          setCategories(cats);
          if (cats.length > 0) setCategoryId(cats[0].id);
        }

        if (userRes.ok) {
          const users: User[] = await userRes.json();
          const techs = users.filter((u) => u.role === 'TECNICO');
          const regulars = users.filter((u) => u.role === 'USUARIO');
          setTechnicians(techs);
          setRegularUsers(regulars);
          if (regulars.length > 0) setOnBehalfUserId(regulars[0].id);
        }
      } catch (err) {
        console.error('Error cargando catálogos:', err);
      }
    }
    initData();
  }, []);

  const handleGlobalAlertToggle = (checked: boolean) => {
    setIsGlobalAlert(checked);
    if (checked) {
      setPriority('CRITICA');
      if (!title.startsWith('[ALERTA HOSPITAL]')) {
        setTitle(`[ALERTA HOSPITAL] ${title}`.trim());
      }
    } else {
      setTitle(title.replace('[ALERTA HOSPITAL] ', ''));
      setPriority('MEDIA');
    }
  };

  const handleAssignToMe = () => {
    if (currentUser) {
      setAssignedToId(currentUser.id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !categoryId) {
      setErrorMsg('Por favor llena todos los campos obligatorios.');
      return;
    }

    if (!currentUser) {
      setErrorMsg('Debes tener una sesión activa para reportar.');
      return;
    }

    // Determinar quién figura como autor del ticket
    let finalAuthorId = currentUser.id;
    if (isStaff && reportMode === 'ON_BEHALF' && onBehalfUserId) {
      finalAuthorId = onBehalfUserId;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          categoryId,
          priority,
          authorId: finalAuthorId,
          assignedToId: assignedToId || null,
        }),
      });

      if (res.ok) {
        const newTicket = await res.json();
        router.push(`/tickets/${newTicket.id}?created=true`);
      } else {
        const errData = await res.json();
        setErrorMsg(errData.error || 'Error al guardar el ticket.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Ocurrió un error inesperado al enviar la solicitud.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id === categoryId);
  const suggestedTech =
    selectedCategory?.defaultAssignee ||
    (technicians.length > 0 ? technicians[0] : null);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Botón Volver */}
      <div>
        <Link
          href="/tickets"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al listado de tickets</span>
        </Link>
      </div>

      {/* Tarjeta del Formulario */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="border-b border-slate-100 pb-4 mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            {isStaff ? 'Emitir Incidencia o Solicitud de Servicio TI' : 'Reportar Falla o Incidencia Técnica'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {isStaff
              ? 'Registra requerimientos de infraestructura hospitalaria, mantenimientos preventivos o llamadas recibidas de áreas clínicas'
              : 'Detalla el problema ocurrido en el consultorio, estación de enfermería, servicio o sistema clínico para asignarle un técnico de soporte'}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* SECCIÓN 1: MODALIDAD DE SOLICITUD (PARA TÉCNICOS Y ADMINS) */}
          {isStaff ? (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                ¿A nombre de quién se registra el ticket?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Opción A: Incidencia propia / ronda */}
                <button
                  type="button"
                  onClick={() => setReportMode('SELF')}
                  className={`p-3 rounded-lg border text-left flex items-center gap-3 transition ${reportMode === 'SELF'
                    ? 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                >
                  <Wrench className="w-5 h-5 text-blue-600 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">Mantenimiento Interno / Detección en Ronda</p>
                    <p className="text-[11px] text-slate-500">Solicitante: Departamento de TI ({currentUser?.name})</p>
                  </div>
                </button>

                {/* Opción B: A nombre de personal clínico/hospitalario */}
                <button
                  type="button"
                  onClick={() => setReportMode('ON_BEHALF')}
                  className={`p-3 rounded-lg border text-left flex items-center gap-3 transition ${reportMode === 'ON_BEHALF'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                >
                  <PhoneCall className="w-5 h-5 text-indigo-600 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">A nombre de Personal Clínico / Área</p>
                    <p className="text-[11px] text-slate-500">Atención telefónica o presencial en servicio hospitalario</p>
                  </div>
                </button>
              </div>

              {/* Si eligió a nombre de personal hospitalario: Desplegar selector de usuarios */}
              {reportMode === 'ON_BEHALF' && (
                <div className="pt-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Seleccionar Médico, Enfermero/a o Solicitante que reportó:
                  </label>
                  <select
                    value={onBehalfUserId}
                    onChange={(e) => setOnBehalfUserId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
                  >
                    {regularUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} — {u.department || 'Servicio Clínico'} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          ) : (
            /* Vista para Personal Hospitalario común: muestra su sesión */
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="text-slate-500">Solicitante del reporte: </span>
                <span className="font-bold text-slate-800">{currentUser?.name}</span>
                <span className="text-slate-400"> ({currentUser?.department || 'Servicio Clínico'})</span>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-bold">
                Tu usuario
              </span>
            </div>
          )}

          {/* SECCIÓN 2: ALERTA GENERAL DEL HOSPITAL (SOLO VISIBLE PARA ADMINISTRADOR) */}
          {isAdmin && (
            <div className={`p-4 rounded-xl border transition ${isGlobalAlert ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-400/20' : 'bg-slate-50 border-slate-200'
              }`}>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isGlobalAlert}
                  onChange={(e) => handleGlobalAlertToggle(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-amber-600" />
                    Publicar como Alerta / Contingencia General del Hospital
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    Úsalo para fallas masivas (ej. <strong>Caída del sistema HIS / Historia Clínica</strong>, corte de red hospitalaria o mantenimiento de servidores). Se mostrará un aviso destacado en el panel de todo el personal médico, enfermería y técnicos TI.
                  </p>
                </div>
              </label>
            </div>
          )}

          {/* Título de la Incidencia */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Título resumido de la falla <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Monitor no enciende en UCI, No hay internet, Activación de Windows, Mouse dañado, Teléfono sin tono..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Descripción Detallada */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Descripción detallada de la incidencia <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-sky-600 font-medium inline-flex items-center gap-1">
                <Wand2 className="w-3 h-3" />
                Clasificación automática en tiempo real
              </span>
            </div>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe qué está pasando (ej: 'no hay internet en el piso', 'el monitor no prende', 'necesito activar Windows', 'mouse no responde', 'teléfono sin tono') e indica tu sala o consultorio..."
              className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
            ></textarea>
          </div>

          {/* PANEL DE ASISTENTE INTELIGENTE POR PALABRAS CLAVE (TIEMPO REAL) */}
          {autoSuggestion && (
            <div className="p-4 rounded-xl bg-gradient-to-br from-sky-50 via-blue-50/60 to-emerald-50/50 border border-sky-200 shadow-sm space-y-3 animate-in fade-in duration-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Asistente Inteligente de Clasificación (Tiempo Real)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Palabras clave detectadas:{' '}
                      {autoSuggestion.matchedKeywords.map((kw, i) => (
                        <span
                          key={kw}
                          className="inline-block bg-white border border-sky-200 text-sky-800 font-semibold px-1.5 py-0.2 rounded text-[10px] mr-1"
                        >
                          {kw}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    autoSuggestion.confidence === 'ALTA'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : 'bg-sky-100 text-sky-800 border-sky-200'
                  }`}
                >
                  Coincidencia {autoSuggestion.confidence.toLowerCase()}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {/* Sugerencia de Categoría */}
                <div className="bg-white/90 rounded-lg p-2.5 border border-sky-100 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Categoría recomendada
                    </span>
                    <span className="font-bold text-slate-800 truncate block">
                      {autoSuggestion.category.name}
                    </span>
                  </div>
                  {categoryId === autoSuggestion.category.id ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> Aplicada
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryId(autoSuggestion.category.id);
                        setManualCategoryOverride(false);
                      }}
                      className="text-[10px] font-bold text-sky-700 hover:text-sky-900 bg-sky-50 hover:bg-sky-100 px-2 py-1 rounded border border-sky-200 transition cursor-pointer shrink-0"
                    >
                      Aplicar
                    </button>
                  )}
                </div>

                {/* Sugerencia de Prioridad */}
                <div className="bg-white/90 rounded-lg p-2.5 border border-sky-100 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Prioridad sugerida
                    </span>
                    <span className="font-bold text-slate-800 block">
                      {autoSuggestion.priority}
                    </span>
                    <span className="text-[10px] text-slate-500 line-clamp-1">
                      {autoSuggestion.priorityReason}
                    </span>
                  </div>
                  {priority === autoSuggestion.priority ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> Aplicada
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPriority(autoSuggestion.priority);
                        setManualPriorityOverride(false);
                      }}
                      className="text-[10px] font-bold text-sky-700 hover:text-sky-900 bg-sky-50 hover:bg-sky-100 px-2 py-1 rounded border border-sky-200 transition cursor-pointer shrink-0"
                    >
                      Aplicar
                    </button>
                  )}
                </div>
              </div>

              {/* Consejo rápido de autoverificación */}
              <div className="bg-amber-50/90 border border-amber-200/80 rounded-lg p-2.5 flex items-start gap-2 text-[11px] text-amber-950">
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-900">Verificación rápida antes de enviar: </span>
                  <span>{autoSuggestion.quickTip}</span>
                </div>
              </div>
            </div>
          )}

          {/* Categoría y Prioridad */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Categoría del problema <span className="text-rose-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setManualCategoryOverride(true);
                }}
                required
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              {/* Indicador de equipo asignado en Sótano 1 */}
              {suggestedTech && (
                <div className="mt-2 p-2.5 rounded-lg bg-blue-50 border border-blue-100 flex items-start gap-2 text-[11px] text-blue-900 animate-in fade-in duration-200">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-blue-800">Próximo disponible en Sótano 1: </span>
                    <strong className="text-slate-900">{suggestedTech.name}</strong>
                    <span className="text-blue-600 block sm:inline sm:ml-1">
                      (Balanceo por menor carga)
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nivel de Prioridad / Urgencia <span className="text-rose-500">*</span>
              </label>
              <select
                value={priority}
                onChange={(e) => {
                  setPriority(e.target.value as TicketPriority);
                  setManualPriorityOverride(true);
                }}
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
              >
                <option value="BAJA">Baja (Consultas o mejoras programadas)</option>
                <option value="MEDIA">Media (Afecta parcialmente una estación o periférico)</option>
                <option value="ALTA">Alta (Equipo no operativo / retrasa atención clínica)</option>
                <option value="CRITICA">Crítica (Afecta Urgencias, UCI, red clínica o sistema HIS)</option>
              </select>
            </div>
          </div>

          {/* A QUIÉN VA DIRIGIDO (ASIGNACIÓN AUTOMÁTICA O MANUAL) */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-blue-600" />
                <span>Asignación de Soporte Técnico (Sótano 1)</span>
              </label>
              {/* Botón rápido "Asignármelo a mí" para técnicos */}
              {isStaff && (
                <button
                  type="button"
                  onClick={handleAssignToMe}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-md border border-blue-200 transition flex items-center gap-1 cursor-pointer"
                >
                  ⚡ Asignármelo a mí
                </button>
              )}
            </div>

            <select
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
            >
              <option value="">
                🤖 Balanceo Equitativo en Sótano 1{' '}
                {suggestedTech
                  ? `(Siguiente disponible: ${suggestedTech.name})`
                  : '(Según menor carga de trabajo)'}
              </option>
              {technicians.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.department || 'Sótano 1 — Soporte Técnico TI'}
                  {t.id === currentUser?.id ? ' (Tú)' : ''}
                  {t.id === suggestedTech?.id ? ' ★ Menor carga' : ''}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {isStaff
                ? 'Todo el equipo de soporte comparte Sótano 1: por defecto el sistema asigna equitativamente al técnico con menos tickets activos, y cualquiera puede tomar el ticket si está libre.'
                : 'Tu solicitud será derivada de inmediato al equipo de Soporte Técnico TI (Sótano 1), asignándose automáticamente al técnico con mayor disponibilidad.'}
            </p>
          </div>

          {/* Botones de acción */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Link
              href="/tickets"
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800 transition"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-lg shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Emitiendo...' : 'Emitir Ticket'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
