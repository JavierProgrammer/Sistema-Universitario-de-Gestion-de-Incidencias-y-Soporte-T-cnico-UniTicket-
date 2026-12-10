'use client';

import React from 'react';

interface MediTicketLogoProps {
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

// Icono SVG con cruz medica y check de confirmacion
export function MediTicketIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="MediTicket Logo"
    >
      <rect x="4" y="4" width="56" height="56" rx="14" fill="#0284c7" />
      <rect x="27" y="13" width="10" height="34" rx="2" fill="#ffffff" />
      <rect x="15" y="25" width="34" height="10" rx="2" fill="#ffffff" />
      <circle cx="46" cy="46" r="11" fill="#059669" stroke="#ffffff" strokeWidth="2.5" />
      <path
        d="M41 46 L44.5 49.5 L51 42.5"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Logotipo completo reutilizable para tema oscuro (sidebar) o claro (login y boleta)
export function MediTicketLogo({
  theme = 'dark',
  size = 'md',
  showSubtitle = true,
  className = '',
}: MediTicketLogoProps) {
  const isDark = theme === 'dark';

  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  const subtitleSizes = {
    sm: 'text-[9px]',
    md: 'text-[11px]',
    lg: 'text-xs',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="shrink-0 flex items-center justify-center">
        <MediTicketIcon className={iconSizes[size]} />
      </div>
      <div className="flex flex-col justify-center">
        <div className={`font-black tracking-tight leading-none ${titleSizes[size]}`}>
          <span className="text-[#0284c7]">Medi</span>
          <span className={isDark ? 'text-slate-100 font-semibold' : 'text-slate-700 font-semibold'}>
            Ticket
          </span>
        </div>
        {showSubtitle && (
          <span
            className={`font-medium tracking-wide mt-1 leading-none ${subtitleSizes[size]} ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Soporte TI Hospitalario
          </span>
        )}
      </div>
    </div>
  );
}
