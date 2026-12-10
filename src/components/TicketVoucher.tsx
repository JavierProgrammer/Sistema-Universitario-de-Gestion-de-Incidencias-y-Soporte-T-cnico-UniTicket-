'use client';

import React from 'react';
import { Ticket } from '@/lib/types';
import { Tag, User, Wrench } from 'lucide-react';
import { MediTicketLogo } from '@/components/MediTicketLogo';

interface TicketVoucherProps {
  ticket: Ticket;
}

export function TicketVoucher({ ticket }: TicketVoucherProps) {
  const formattedDate = new Date(ticket.createdAt).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const formattedTime = new Date(ticket.createdAt).toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const printTimestamp = new Date().toLocaleString('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'CRITICA':
        return { label: 'Crítica', color: 'bg-rose-100 text-rose-800 border-rose-300' };
      case 'ALTA':
        return { label: 'Alta', color: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'MEDIA':
        return { label: 'Media', color: 'bg-blue-100 text-blue-800 border-blue-300' };
      case 'BAJA':
      default:
        return { label: 'Baja', color: 'bg-slate-100 text-slate-700 border-slate-300' };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'RESUELTO':
        return { label: 'Resuelto', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'EN_PROCESO':
        return { label: 'En Proceso', color: 'bg-indigo-100 text-indigo-800 border-indigo-300' };
      case 'ASIGNADO':
        return { label: 'Asignado a Técnico', color: 'bg-blue-100 text-blue-800 border-blue-300' };
      case 'EN_ESPERA':
        return { label: 'En Espera', color: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'CERRADO':
        return { label: 'Cerrado', color: 'bg-slate-200 text-slate-800 border-slate-300' };
      case 'ABIERTO':
      default:
        return { label: 'Abierto / Nuevo', color: 'bg-sky-100 text-sky-800 border-sky-300' };
    }
  };

  const priorityMeta = getPriorityLabel(ticket.priority);
  const statusMeta = getStatusLabel(ticket.status);

  return (
    <div className="bg-white text-slate-900 border-2 border-slate-800 rounded-xl p-6 sm:p-8 max-w-3xl mx-auto shadow-sm print:shadow-none print:border-2 print:border-slate-800 print:p-6 print:rounded-lg print:max-w-none print:w-full">
      {/* 1. ENCABEZADO INSTITUCIONAL MEDITICKET */}
      <div className="border-b-2 border-slate-800 pb-5 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <MediTicketLogo theme="light" size="md" />
          <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight mt-2 uppercase tracking-wide">
            COMPROBANTE OFICIAL DE ATENCIÓN DE INCIDENCIA
          </h2>
          <p className="text-xs text-slate-500">
            Departamento de Tecnologías de Información y Sistemas Clínicos
          </p>
        </div>

        {/* Bloque de Folio / Código de Ticket */}
        <div className="text-left sm:text-right bg-slate-50 p-3 rounded-lg border border-slate-300 min-w-[180px]">
          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 block">
            N° de Folio / Ticket
          </span>
          <span className="font-mono text-xl font-black text-slate-900 tracking-wider block">
            {ticket.ticketNumber}
          </span>
          {/* Código de barras simulado */}
          <div className="flex items-center justify-start sm:justify-end gap-[2px] mt-1.5 opacity-80" aria-hidden="true">
            <div className="w-1 h-4 bg-slate-800"></div>
            <div className="w-0.5 h-4 bg-slate-800"></div>
            <div className="w-1.5 h-4 bg-slate-800"></div>
            <div className="w-0.5 h-4 bg-slate-800"></div>
            <div className="w-2 h-4 bg-slate-800"></div>
            <div className="w-1 h-4 bg-slate-800"></div>
            <div className="w-0.5 h-4 bg-slate-800"></div>
            <div className="w-1.5 h-4 bg-slate-800"></div>
            <div className="w-1 h-4 bg-slate-800"></div>
            <div className="w-2 h-4 bg-slate-800"></div>
            <div className="w-0.5 h-4 bg-slate-800"></div>
            <div className="w-1 h-4 bg-slate-800"></div>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            {formattedDate} • {formattedTime}
          </span>
        </div>
      </div>

      {/* 2. REJILLA DE DATOS DEL FORMULARIO */}
      <div className="space-y-4">
        {/* BLOQUE A: DATOS DEL SOLICITANTE Y REQUERIMIENTO */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Tarjeta Solicitante */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              <User className="w-3.5 h-3.5 text-[#0066cc]" />
              <span>Datos del Solicitante</span>
            </div>
            <div className="space-y-1 text-xs">
              <p>
                <span className="text-slate-500">Nombre: </span>
                <span className="font-bold text-slate-900">{ticket.author?.name || 'No especificado'}</span>
              </p>
              <p>
                <span className="text-slate-500">Correo: </span>
                <span className="font-medium text-slate-800">{ticket.author?.email || 'N/A'}</span>
              </p>
              <p>
                <span className="text-slate-500">Servicio/Área: </span>
                <span className="font-medium text-slate-800">{ticket.author?.department || 'Área Hospitalaria / Sede Central'}</span>
              </p>
              <p>
                <span className="text-slate-500">Perfil: </span>
                <span className="capitalize font-semibold text-slate-700">
                  {ticket.author?.role === 'USUARIO' ? 'Personal Clínico / Solicitante' : ticket.author?.role?.toLowerCase() || 'Usuario'}
                </span>
              </p>
            </div>
          </div>

          {/* Tarjeta Clasificación */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              <Tag className="w-3.5 h-3.5 text-indigo-600" />
              <span>Clasificación del Servicio</span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Categoría:</span>
                <span className="font-bold text-slate-900">{ticket.category?.name || 'General TI'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Prioridad:</span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${priorityMeta.color}`}>
                  {priorityMeta.label}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Estatus:</span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${statusMeta.color}`}>
                  {statusMeta.label}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Técnico a cargo:</span>
                <span className="font-semibold text-slate-900">
                  {ticket.assignedTo?.name || 'En espera de asignación'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* BLOQUE B: CONTENIDO DEL FORMULARIO (ASUNTO Y DESCRIPCIÓN) */}
        <div className="border border-slate-300 rounded-lg overflow-hidden">
          <div className="bg-slate-100 px-4 py-2 border-b border-slate-300 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Detalle de la Incidencia Reportada en Formulario
            </span>
            <span className="text-[11px] text-slate-500">Registro Original</span>
          </div>
          <div className="p-4 space-y-3 bg-white">
            <div>
              <span className="text-[11px] uppercase font-bold text-slate-500 block mb-0.5">
                Título o Asunto de la Falla:
              </span>
              <h2 className="text-base font-bold text-slate-900">
                {ticket.title}
              </h2>
            </div>

            <div>
              <span className="text-[11px] uppercase font-bold text-slate-500 block mb-1">
                Descripción Detallada del Problema:
              </span>
              <p className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                {ticket.description}
              </p>
            </div>
          </div>
        </div>

        {/* BLOQUE C: DIAGNÓSTICO Y SOLUCIÓN TÉCNICA */}
        <div className="border border-slate-300 rounded-lg overflow-hidden">
          <div className="bg-slate-100 px-4 py-2 border-b border-slate-300 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-slate-700" />
              <span>Diagnóstico y Solución Técnica Institucional</span>
            </span>
            {ticket.resolvedAt && (
              <span className="text-[11px] font-bold text-emerald-700">
                Resuelto el {new Date(ticket.resolvedAt).toLocaleDateString('es-ES')}
              </span>
            )}
          </div>
          <div className="p-4 bg-white text-xs">
            {ticket.solutionNotes ? (
              <p className="text-slate-800 whitespace-pre-wrap leading-relaxed bg-emerald-50/60 p-3 rounded-lg border border-emerald-200">
                {ticket.solutionNotes}
              </p>
            ) : (
              <div className="text-slate-500 italic space-y-2 py-1">
                <p>
                  Estado: <strong>Incidencia en proceso de diagnóstico y atención por el equipo técnico.</strong>
                </p>
                <div className="border-t border-dashed border-slate-200 pt-2 text-[11px] text-slate-400">
                  Espacio reservado para notas de campo y diagnóstico técnico durante la intervención:
                  <div className="h-10 mt-1 border border-dashed border-slate-300 rounded bg-slate-50/50"></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* BLOQUE D: SECCIÓN DE CONFORMIDAD Y FIRMAS */}
        <div className="border-2 border-slate-800 rounded-lg p-4 bg-white mt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 text-center mb-6">
            Constancia de Conformidad y Entrega de Servicio
          </h3>

          <div className="grid grid-cols-2 gap-8 pt-6">
            {/* Firma Solicitante */}
            <div className="text-center">
              <div className="border-t-2 border-slate-800 pt-2 mx-4">
                <p className="font-bold text-xs text-slate-900">
                  {ticket.author?.name || 'Firma del Solicitante'}
                </p>
                <p className="text-[10px] text-slate-500">
                  {ticket.author?.department || 'Personal Hospitalario / Solicitante'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  DNI / Cédula: ________________________
                </p>
              </div>
            </div>

            {/* Firma Técnico */}
            <div className="text-center">
              <div className="border-t-2 border-slate-800 pt-2 mx-4">
                <p className="font-bold text-xs text-slate-900">
                  {ticket.assignedTo?.name || 'Técnico Responsable TI'}
                </p>
                <p className="text-[10px] text-slate-500">
                  MediTicket • Soporte Técnico TI (Sótano 1)
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Firma y Sello de Conformidad
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. PIE DE PÁGINA OFICIAL */}
      <div className="border-t border-slate-300 pt-4 mt-6 text-center text-[10px] text-slate-500 space-y-1">
        <p className="font-medium text-slate-600">
          Documento emitido por la plataforma <span className="font-bold text-[#0284c7]">MediTicket</span> (Soporte TI Hospitalario). Válido como constancia oficial de reporte y trazabilidad técnica.
        </p>
        <p className="text-slate-400">
          Ticket ID: <span className="font-mono">{ticket.id}</span> • Impreso / Exportado el: {printTimestamp}
        </p>
      </div>
    </div>
  );
}
