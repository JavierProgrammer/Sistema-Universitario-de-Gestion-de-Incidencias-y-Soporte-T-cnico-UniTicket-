import React from 'react';
import { TicketPriority, TicketStatus } from '@/lib/types';

export function StatusBadge({ status }: { status: TicketStatus }) {
  const config: Record<TicketStatus, { label: string; bg: string; text: string; dot: string }> = {
    ABIERTO: {
      label: 'Abierto',
      bg: 'bg-amber-50 border-amber-200',
      text: 'text-amber-800',
      dot: 'bg-amber-500',
    },
    ASIGNADO: {
      label: 'Asignado',
      bg: 'bg-blue-50 border-blue-200',
      text: 'text-blue-800',
      dot: 'bg-blue-500',
    },
    EN_PROCESO: {
      label: 'En Proceso',
      bg: 'bg-indigo-50 border-indigo-200',
      text: 'text-indigo-800',
      dot: 'bg-indigo-500',
    },
    EN_ESPERA: {
      label: 'En Espera',
      bg: 'bg-orange-50 border-orange-200',
      text: 'text-orange-800',
      dot: 'bg-orange-500',
    },
    RESUELTO: {
      label: 'Resuelto',
      bg: 'bg-emerald-50 border-emerald-200',
      text: 'text-emerald-800',
      dot: 'bg-emerald-500',
    },
    CERRADO: {
      label: 'Cerrado',
      bg: 'bg-slate-100 border-slate-200',
      text: 'text-slate-700',
      dot: 'bg-slate-400',
    },
  };

  const item = config[status] || config.ABIERTO;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${item.bg} ${item.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`}></span>
      {item.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const config: Record<TicketPriority, { label: string; bg: string }> = {
    BAJA: {
      label: 'Baja',
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    MEDIA: {
      label: 'Media',
      bg: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    ALTA: {
      label: 'Alta',
      bg: 'bg-orange-50 text-orange-700 border-orange-200',
    },
    CRITICA: {
      label: 'Crítica / Urgente',
      bg: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold',
    },
  };

  const item = config[priority] || config.MEDIA;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs border ${item.bg}`}
    >
      {item.label}
    </span>
  );
}
